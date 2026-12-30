"""Read-only analytics service for the Zenve Fashion Django database.

Zero mock/fake data: every metric is computed directly from live database rows.
If the Fashion DB is unreachable or missing tables, endpoints return
`connected: false` with the exact missing table list so the UI can show an
actionable connection banner instead of fabricated numbers.

Sensitive columns (account_number, ifsc_code, pan_number, payment signature)
are NEVER returned raw to API clients.
"""
from __future__ import annotations

from collections import defaultdict
from datetime import date, datetime
from decimal import Decimal
from typing import Any

from sqlalchemy import inspect, text

from app.core.database import get_fashion_connection_info, get_fashion_engine

# All 33 tables defined in Zenve_fashion_DB.pages
FASHION_TABLES: list[str] = [
    "accounts_customer",
    "accounts_customeraddress",
    "accounts_employee",
    "accounts_notificationread",
    "cart_cart",
    "cart_cartitem",
    "collections",
    "daily_featured_selection",
    "designer",
    "designer_account_details",
    "designer_credit_statement",
    "designer_credit_wallet",
    "designers_designeremail",
    "designers_designeremailnotification",
    "offline_fashion_credit",
    "offline_plan_request",
    "online_fashion_credit",
    "orders_order",
    "orders_orderitem",
    "orders_returnrequest",
    "orders_returnrequestimage",
    "orders_returnrequestitem",
    "orders_settlement",
    "orders_shipment",
    "payments_payment",
    "product",
    "product_size_stock",
    "products_mediaasset",
    "products_mediajob",
    "products_productimage",
    "showroom_appointments",
    "wishlist_wishlist",
    "wishlist_wishlistitem",
]

# Status helpers (tolerant to Django casing / enum variants)
_PAID_STATUSES = {"paid", "captured", "completed", "success", "succeeded", "settled"}
_REFUND_STATUSES = {"refunded", "refund", "partially_refunded", "partial_refund"}
_CANCEL_STATUSES = {"cancelled", "canceled", "failed", "rejected", "void"}
_RETURN_OPEN_STATUSES = {"pending", "requested", "open", "approved", "pickup_scheduled", "in_transit", "received"}
_KYC_PENDING_STATUSES = {"pending", "submitted", "in_review", "under_review", "requested", ""}
_SETTLED_STATUSES = {"paid", "settled", "disbursed", "completed", "reconciled"}


# ---------------------------------------------------------------------------
# Generic safe conversion & DB introspection helpers
# ---------------------------------------------------------------------------

def _f(val: Any) -> float:
    if val is None or val == "":
        return 0.0
    if isinstance(val, Decimal):
        return float(val)
    try:
        return float(val)
    except (TypeError, ValueError):
        return 0.0


def _i(val: Any) -> int:
    return int(round(_f(val)))


def _b(val: Any) -> bool:
    if isinstance(val, bool):
        return val
    if isinstance(val, (int, float)):
        return val != 0
    if isinstance(val, str):
        return val.strip().lower() in {"1", "true", "yes", "y", "t"}
    return False


def _s(val: Any, default: str = "") -> str:
    if val is None:
        return default
    return str(val).strip()


def _day(val: Any) -> str:
    if val is None:
        return ""
    if isinstance(val, datetime):
        return val.date().isoformat()
    if isinstance(val, date):
        return val.isoformat()
    s = str(val).strip()
    if len(s) >= 10 and s[4:5] == "-" and s[7:8] == "-":
        return s[:10]
    return ""


def _in_range(val: Any, start: str | None, end: str | None) -> bool:
    if not start and not end:
        return True
    d = _day(val)
    if not d:
        return False
    if start and d < start:
        return False
    if end and d > end:
        return False
    return True


def _mask_last4(val: Any) -> str:
    s = _s(val)
    if not s:
        return ""
    return f"••••{s[-4:]}" if len(s) > 4 else "••••"


def _quote_ident(dialect: str, name: str) -> str:
    if dialect == "mysql":
        return f"`{name}`"
    return f'"{name}"'


def _inspect_schema(eng) -> dict[str, set[str]]:
    """Return {table_name: {col_name, ...}} for Fashion tables present in DB."""
    if eng is None:
        return {}
    try:
        insp = inspect(eng)
        present = set(insp.get_table_names())
        schema: dict[str, set[str]] = {}
        for t in FASHION_TABLES:
            if t in present:
                try:
                    schema[t] = {c["name"] for c in insp.get_columns(t)}
                except Exception:
                    schema[t] = set()
        return schema
    except Exception:
        return {}


def _fetch_table(eng, schema: dict[str, set[str]], table: str, cols: list[str], limit: int = 20000) -> list[dict[str, Any]]:
    """Safely SELECT an explicit allowlist of existing columns from `table`."""
    if eng is None or table not in schema:
        return []
    available = schema[table]
    selected = [c for c in cols if c in available]
    if not selected:
        return []
    dialect = eng.dialect.name
    q_cols = ", ".join(_quote_ident(dialect, c) for c in selected)
    q_table = _quote_ident(dialect, table)
    sql = text(f"SELECT {q_cols} FROM {q_table} LIMIT :lim")
    with eng.connect() as conn:
        rows = conn.execute(sql, {"lim": limit}).mappings().all()
        return [dict(r) for r in rows]


def _base_payload(eng, schema: dict[str, set[str]], required: list[str]) -> dict[str, Any]:
    conn_info = get_fashion_connection_info()
    found = sorted(schema.keys())
    missing_all = [t for t in FASHION_TABLES if t not in schema]
    missing_required = [t for t in required if t not in schema]
    connected = eng is not None and len(missing_required) < len(required)
    return {
        "connected": connected,
        "mode": "live" if connected else "disconnected",
        "connection": conn_info,
        "tables_found": found,
        "tables_found_count": len(found),
        "tables_expected_count": len(FASHION_TABLES),
        "tables_missing": missing_all,
        "tables_missing_required": missing_required,
    }


def _sorted_counts(counter: dict[str, int | float], limit: int = 12) -> list[dict[str, Any]]:
    items = sorted(counter.items(), key=lambda kv: kv[1], reverse=True)[:limit]
    return [{"label": k or "Unspecified", "value": round(v, 2) if isinstance(v, float) else v} for k, v in items]


def _is_paid_order(o: dict[str, Any]) -> bool:
    ps = _s(o.get("payment_status")).lower()
    os_ = _s(o.get("order_status")).lower()
    if ps in _CANCEL_STATUSES or os_ in _CANCEL_STATUSES:
        return False
    if ps in _REFUND_STATUSES or os_ in _REFUND_STATUSES:
        return False
    return ps in _PAID_STATUSES or os_ in {"delivered", "shipped", "completed", "paid", "confirmed", "packed"}


def _build_product_lookup(products: list[dict[str, Any]], designers: list[dict[str, Any]]) -> tuple[dict, dict]:
    p_map = {str(p.get("id")): p for p in products if p.get("id") is not None}
    d_map = {str(d.get("id")): d for d in designers if d.get("id") is not None}
    return p_map, d_map


def _designer_label(d: dict[str, Any] | None) -> str:
    if not d:
        return "Unassigned"
    return _s(d.get("brand_name")) or _s(d.get("designer_name")) or _s(d.get("designer_code")) or f"Designer #{d.get('id')}"


def _is_online_product(p: dict[str, Any] | None) -> bool:
    if not p:
        return False
    ch = _s(p.get("sales_channel")).lower()
    return ch in {"online", "both", "all", "omnichannel", "web", "app", ""}


# ---------------------------------------------------------------------------
# Column allowlists (explicit, never selects secrets/hashes/raw bank IDs)
# ---------------------------------------------------------------------------
_COLS_CUSTOMER = ["id", "phone_number", "gender", "date_of_birth", "city", "state", "country", "postal_code", "is_verified", "created_at", "updated_at", "user_id"]
_COLS_ADDRESS = ["id", "full_name", "city", "state", "country", "postal_code", "is_default", "created_at", "customer_id"]
_COLS_EMPLOYEE = ["id", "employee_id", "designation", "gender", "city", "state", "is_active", "joining_date", "created_at", "user_id"]
_COLS_CART = ["id", "created_at", "updated_at", "customer_id"]
_COLS_CARTITEM = ["id", "product_id", "product_name", "product_image", "quantity", "price", "size", "color", "color_hex", "created_at", "updated_at", "user_id"]
_COLS_COLLECTIONS = ["id", "name", "slug", "category", "item_count", "created_at"]
_COLS_FEATURED = ["id", "selection_date", "category", "slot_index", "product_id", "created_at"]
_COLS_DESIGNER = [
    "id", "designer_code", "designer_name", "brand_name", "owner_name", "email", "phone",
    "city", "state", "country", "primary_category", "tier", "take_rate", "kyc_status",
    "kyc_verified_at", "contract_start_date", "contract_end_date", "contract_signed", "stage",
    "is_active", "lead_source", "sales_owner", "next_followup_date", "acquisition_cost",
    "renewal_likelihood", "lost_reason", "health_score", "monthly_gmv", "lifetime_gmv",
    "sku_productivity", "offline_membership_plan", "online_membership_plan", "credit_points",
    "renewal_preference", "fulfillment", "gst_requested_at", "created_at", "updated_at", "user_id",
]
_COLS_DESIGNER_BANK = ["id", "account_holder_name", "account_number", "is_verified", "created_at", "updated_at", "designer_id"]
_COLS_CREDIT_WALLET = ["id", "online_credits", "offline_credits", "points_used", "online_plan", "offline_plan", "offline_pack_expiry", "created_at", "updated_at", "designer_id"]
_COLS_CREDIT_STMT = ["id", "description", "channel", "points", "date_str", "created_at", "designer_id", "wallet_id"]
_COLS_DESIGNER_EMAIL = ["id", "event_key", "kind", "status", "attempts", "last_error", "created_at", "sent_at", "designer_id", "order_id", "channel"]
_COLS_DESIGNER_EMAIL_NOTIF = ["id", "event_key", "event", "status", "attempts", "last_error", "created_at", "sent_at", "designer_id"]
_COLS_OFFLINE_PLAN = ["id", "plan", "membership_price", "original_membership_price", "credit_points", "included_catalogue", "per_showroom", "extra_catalogue", "extra_per_showroom", "min_days", "average_sku", "is_active", "created_at"]
_COLS_OFFLINE_REQ = ["id", "plan_name", "price", "status", "created_at", "updated_at", "designer_id", "plan_id"]
_COLS_ONLINE_PLAN = ["id", "plan", "catalogue", "products", "credit_points", "catalogue_charge_points", "min_days", "is_active", "created_at"]
_COLS_ORDER = [
    "id", "order_number", "subtotal", "discount", "shipping", "total",
    "payment_status", "payment_method", "order_status",
    "shipping_full_name", "shipping_city", "shipping_state", "shipping_country",
    "shipping_postal_code", "estimated_delivery", "created_at", "updated_at",
    "user_id", "shipping_email", "user_id_string",
]
_COLS_ORDERITEM = ["id", "product_id", "product_name", "product_image", "quantity", "price", "total", "size", "color", "created_at", "order_id"]
_COLS_RETURN = [
    "id", "status", "reason", "pickup_full_name", "pickup_city", "pickup_state",
    "refund_amount", "stock_restored_at", "received_at", "refunded_at",
    "created_at", "updated_at", "customer_id", "order_id",
]
_COLS_RETURN_ITEM = ["id", "quantity", "order_item_id", "return_request_id"]
_COLS_RETURN_IMG = ["id", "image", "created_at", "return_request_id"]
_COLS_SETTLEMENT = [
    "id", "settlement_number", "is_reversal", "gmv", "take_rate", "commission_amount",
    "tax_amount", "payout_amount", "status", "payout_reference", "paid_at", "reconciled_at",
    "created_at", "updated_at", "designer_id", "order_id", "order_item_id", "return_request_id",
    "batch_id", "disbursed_by", "payment_gateway_fee", "payout_channel", "payout_method",
]
_COLS_SHIPMENT = [
    "id", "tracking_number", "order_number", "customer_name", "courier", "status",
    "expected_delivery", "origin_hub", "destination_hub", "created_at", "updated_at", "order_id",
]
_COLS_PAYMENT = ["id", "payment_id", "gateway", "amount", "currency", "status", "gateway_order_id", "created_at", "updated_at", "order_id", "user_id"]
_COLS_PRODUCT = [
    "id", "product_name", "sku", "designer_id", "category", "subcategory", "colour", "size",
    "material", "mrp", "selling_price", "discount_percentage", "inventory_quantity",
    "low_stock_threshold", "fulfilment_location", "fast_delivery", "status", "is_active",
    "is_live", "primary_image", "created_at", "updated_at", "damaged_quantity",
    "in_transit_quantity", "qa_score", "quarantined_quantity", "reserved_quantity",
    "returned_quantity", "bestseller", "collection", "featured", "gst_rate", "hsn",
    "limited_edition", "new_arrival", "occasion", "origin", "pet_safety", "season",
    "sales_channel", "growth_social_promotion", "growth_video_shoot",
    "social_media_shoot_date", "social_media_status",
]
_COLS_SIZE_STOCK = ["id", "size", "online_quantity", "offline_quantity", "created_at", "updated_at", "product_id"]
_COLS_MEDIA_JOB = ["id", "status", "figma_url", "sent_at", "updated_at", "product_id"]
_COLS_MEDIA_ASSET = ["id", "image", "created_at", "job_id"]
_COLS_PRODUCT_IMG = ["id", "position", "image", "product_id"]
_COLS_APPT = [
    "id", "full_name", "email", "phone", "preferred_date", "preferred_time",
    "guest_count", "pet_name", "pet_breed", "service_interest", "status", "created_at",
]
_COLS_WISHLIST = ["id", "created_at", "customer_id", "product_id"]
_COLS_WISHLIST_ITEM = ["id", "product_id", "created_at", "user_id"]


# ---------------------------------------------------------------------------
# 1. Connection & Table Status
# ---------------------------------------------------------------------------

def get_status() -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["orders_order", "product", "designer"])
    counts: dict[str, int] = {}
    if eng is not None and schema:
        dialect = eng.dialect.name
        with eng.connect() as conn:
            for t in sorted(schema.keys()):
                try:
                    q_t = _quote_ident(dialect, t)
                    counts[t] = int(conn.execute(text(f"SELECT COUNT(*) FROM {q_t}")).scalar() or 0)
                except Exception:
                    counts[t] = -1
    base["table_counts"] = counts
    base["tables_detail"] = [
        {"table": t, "present": t in schema, "columns": len(schema.get(t, ())), "row_count": counts.get(t, 0)}
        for t in FASHION_TABLES
    ]
    return base


# ---------------------------------------------------------------------------
# 2. Fashion Dashboard (Executive Overview)
# ---------------------------------------------------------------------------

def get_overview(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["orders_order", "product", "designer"])
    if not base["connected"]:
        return base

    orders_all = _fetch_table(eng, schema, "orders_order", _COLS_ORDER)
    orders = [o for o in orders_all if _in_range(o.get("created_at"), start, end)]
    items = _fetch_table(eng, schema, "orders_orderitem", _COLS_ORDERITEM)
    returns_all = _fetch_table(eng, schema, "orders_returnrequest", _COLS_RETURN)
    returns = [r for r in returns_all if _in_range(r.get("created_at"), start, end)]
    products = _fetch_table(eng, schema, "product", _COLS_PRODUCT)
    designers = _fetch_table(eng, schema, "designer", _COLS_DESIGNER)
    stock = _fetch_table(eng, schema, "product_size_stock", _COLS_SIZE_STOCK)
    appts = [a for a in _fetch_table(eng, schema, "showroom_appointments", _COLS_APPT) if _in_range(a.get("preferred_date") or a.get("created_at"), start, end)]
    settlements = [s for s in _fetch_table(eng, schema, "orders_settlement", _COLS_SETTLEMENT) if _in_range(s.get("created_at"), start, end)]
    payments = [p for p in _fetch_table(eng, schema, "payments_payment", _COLS_PAYMENT) if _in_range(p.get("created_at"), start, end)]
    emails = _fetch_table(eng, schema, "designers_designeremail", _COLS_DESIGNER_EMAIL)
    email_notifs = _fetch_table(eng, schema, "designers_designeremailnotification", _COLS_DESIGNER_EMAIL_NOTIF)
    media_jobs = _fetch_table(eng, schema, "products_mediajob", _COLS_MEDIA_JOB)
    media_assets = _fetch_table(eng, schema, "products_mediaasset", _COLS_MEDIA_ASSET)

    p_map, d_map = _build_product_lookup(products, designers)
    paid_orders = [o for o in orders if _is_paid_order(o)]
    paid_ids = {str(o.get("id")) for o in paid_orders}

    gross_gmv = sum(_f(o.get("total")) for o in paid_orders)
    discounts = sum(_f(o.get("discount")) for o in paid_orders)
    refund_amt = sum(_f(r.get("refund_amount")) for r in returns)
    net_rev = gross_gmv - refund_amt
    aov = gross_gmv / len(paid_orders) if paid_orders else 0.0
    return_rate = (len(returns) / len(orders) * 100.0) if orders else 0.0

    # Daily trend
    daily: dict[str, dict[str, Any]] = defaultdict(lambda: {"date": "", "gmv": 0.0, "orders": 0, "paid": 0})
    for o in orders:
        d = _day(o.get("created_at"))
        if not d:
            continue
        daily[d]["date"] = d
        daily[d]["orders"] += 1
        if _is_paid_order(o):
            daily[d]["paid"] += 1
            daily[d]["gmv"] += _f(o.get("total"))
    daily_trend = [
        {"date": k, "gmv": round(v["gmv"], 2), "orders": v["orders"], "paid": v["paid"]}
        for k, v in sorted(daily.items())
    ]

    # Breakdowns
    order_status_counts: dict[str, int] = defaultdict(int)
    payment_method_rev: dict[str, float] = defaultdict(float)
    city_rev: dict[str, float] = defaultdict(float)
    for o in orders:
        order_status_counts[_s(o.get("order_status"), "Unknown")] += 1
        if _is_paid_order(o):
            payment_method_rev[_s(o.get("payment_method"), "Unknown")] += _f(o.get("total"))
            city_rev[_s(o.get("shipping_city"), "Unknown")] += _f(o.get("total"))

    designer_rev: dict[str, float] = defaultdict(float)
    collection_rev: dict[str, float] = defaultdict(float)
    for it in items:
        if str(it.get("order_id")) not in paid_ids:
            continue
        p = p_map.get(str(it.get("product_id")))
        amt = _f(it.get("total")) or (_f(it.get("price")) * _i(it.get("quantity")))
        if p:
            designer_rev[_designer_label(d_map.get(str(p.get("designer_id"))))] += amt
            collection_rev[_s(p.get("collection")) or _s(p.get("category"), "Uncategorized")] += amt

    # Inventory / Low stock
    stock_by_prod: dict[str, int] = defaultdict(int)
    for s in stock:
        stock_by_prod[str(s.get("product_id"))] += _i(s.get("online_quantity")) + _i(s.get("offline_quantity"))
    low_stock_skus = 0
    out_of_stock_skus = 0
    for p in products:
        qty = stock_by_prod.get(str(p.get("id")), _i(p.get("inventory_quantity")))
        thr = _i(p.get("low_stock_threshold")) or 5
        if qty <= 0:
            out_of_stock_skus += 1
        elif qty <= thr:
            low_stock_skus += 1

    active_designers = sum(1 for d in designers if _b(d.get("is_active")))
    pending_kyc = sum(1 for d in designers if _s(d.get("kyc_status")).lower() in _KYC_PENDING_STATUSES)
    commission_total = sum(_f(s.get("commission_amount")) for s in settlements if not _b(s.get("is_reversal")))
    payout_total = sum(_f(s.get("payout_amount")) for s in settlements if not _b(s.get("is_reversal")))
    failed_payments = sum(1 for p in payments if _s(p.get("status")).lower() in _CANCEL_STATUSES)

    recent_orders = sorted(orders, key=lambda o: _s(o.get("created_at")), reverse=True)[:25]

    base["kpis"] = {
        "gross_gmv": round(gross_gmv, 2),
        "net_revenue": round(net_rev, 2),
        "total_orders": len(orders),
        "paid_orders": len(paid_orders),
        "aov": round(aov, 2),
        "discounts": round(discounts, 2),
        "refund_amount": round(refund_amt, 2),
        "return_requests": len(returns),
        "return_rate_pct": round(return_rate, 1),
        "active_designers": active_designers,
        "total_designers": len(designers),
        "pending_kyc": pending_kyc,
        "live_products": sum(1 for p in products if _b(p.get("is_live")) or _b(p.get("is_active"))),
        "low_stock_skus": low_stock_skus,
        "out_of_stock_skus": out_of_stock_skus,
        "showroom_appointments": len(appts),
        "commission_total": round(commission_total, 2),
        "payout_total": round(payout_total, 2),
        "failed_payments": failed_payments,
    }
    base["charts"] = {
        "daily_trend": daily_trend,
        "order_status": _sorted_counts(order_status_counts, 10),
        "payment_methods": _sorted_counts(payment_method_rev, 8),
        "top_designers": _sorted_counts(designer_rev, 10),
        "top_collections": _sorted_counts(collection_rev, 10),
        "top_cities": _sorted_counts(city_rev, 10),
    }
    base["recent_orders"] = [
        {
            "order_number": _s(o.get("order_number")),
            "date": _day(o.get("created_at")),
            "customer": _s(o.get("shipping_full_name"), "—"),
            "city": _s(o.get("shipping_city"), "—"),
            "payment_method": _s(o.get("payment_method"), "—"),
            "payment_status": _s(o.get("payment_status"), "—"),
            "order_status": _s(o.get("order_status"), "—"),
            "total": round(_f(o.get("total")), 2),
        }
        for o in recent_orders
    ]
    base["ops_health"] = {
        "emails_total": len(emails),
        "emails_failed": sum(1 for e in emails if _s(e.get("status")).lower() in {"failed", "error"}),
        "email_notifs_total": len(email_notifs),
        "email_notifs_failed": sum(1 for e in email_notifs if _s(e.get("status")).lower() in {"failed", "error"}),
        "media_jobs_total": len(media_jobs),
        "media_assets_total": len(media_assets),
        "media_jobs_by_status": _sorted_counts(
            _count_field(media_jobs, "status", "Unknown"), 8
        ),
    }
    return base


def _count_field(rows: list[dict[str, Any]], field: str, default: str = "Unknown") -> dict[str, int]:
    out: dict[str, int] = defaultdict(int)
    for r in rows:
        out[_s(r.get(field)) or default] += 1
    return out


# ---------------------------------------------------------------------------
# 3. Fashion Products
# ---------------------------------------------------------------------------

def get_products(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["product", "collections", "orders_orderitem"])
    if not base["connected"]:
        return base

    products = _fetch_table(eng, schema, "product", _COLS_PRODUCT)
    designers = _fetch_table(eng, schema, "designer", _COLS_DESIGNER)
    collections = _fetch_table(eng, schema, "collections", _COLS_COLLECTIONS)
    orders = [o for o in _fetch_table(eng, schema, "orders_order", _COLS_ORDER) if _in_range(o.get("created_at"), start, end)]
    paid_ids = {str(o.get("id")) for o in orders if _is_paid_order(o)}
    order_items = _fetch_table(eng, schema, "orders_orderitem", _COLS_ORDERITEM)
    images = _fetch_table(eng, schema, "products_productimage", _COLS_PRODUCT_IMG)
    featured_sel = _fetch_table(eng, schema, "daily_featured_selection", _COLS_FEATURED)
    media_jobs = _fetch_table(eng, schema, "products_mediajob", _COLS_MEDIA_JOB)
    stock = _fetch_table(eng, schema, "product_size_stock", _COLS_SIZE_STOCK)

    _, d_map = _build_product_lookup(products, designers)

    img_count: dict[str, int] = defaultdict(int)
    for im in images:
        img_count[str(im.get("product_id"))] += 1

    featured_ids = {str(f.get("product_id")) for f in featured_sel if _in_range(f.get("selection_date") or f.get("created_at"), start, end)}

    media_status_by_prod: dict[str, str] = {}
    for mj in media_jobs:
        media_status_by_prod[str(mj.get("product_id"))] = _s(mj.get("status"), "—")

    stock_by_prod: dict[str, int] = defaultdict(int)
    for s in stock:
        stock_by_prod[str(s.get("product_id"))] += _i(s.get("online_quantity")) + _i(s.get("offline_quantity"))

    units_sold: dict[str, int] = defaultdict(int)
    rev_sold: dict[str, float] = defaultdict(float)
    for it in order_items:
        if orders and str(it.get("order_id")) not in paid_ids:
            continue
        pid = str(it.get("product_id"))
        units_sold[pid] += _i(it.get("quantity"))
        rev_sold[pid] += _f(it.get("total")) or (_f(it.get("price")) * _i(it.get("quantity")))

    cat_rev: dict[str, float] = defaultdict(float)
    coll_rev: dict[str, float] = defaultdict(float)
    qa_scores: list[float] = []
    rows = []
    for p in products:
        pid = str(p.get("id"))
        units = units_sold.get(pid, 0)
        rev = rev_sold.get(pid, 0.0)
        qa = _f(p.get("qa_score"))
        if qa > 0:
            qa_scores.append(qa)
        cat = _s(p.get("category"), "Uncategorized")
        coll = _s(p.get("collection"), "Unassigned")
        cat_rev[cat] += rev
        coll_rev[coll] += rev
        rows.append({
            "id": p.get("id"),
            "sku": _s(p.get("sku"), "—"),
            "product_name": _s(p.get("product_name"), "—"),
            "designer": _designer_label(d_map.get(str(p.get("designer_id")))),
            "category": cat,
            "subcategory": _s(p.get("subcategory"), "—"),
            "collection": coll,
            "season": _s(p.get("season"), "—"),
            "sales_channel": _s(p.get("sales_channel"), "—"),
            "mrp": round(_f(p.get("mrp")), 2),
            "selling_price": round(_f(p.get("selling_price")), 2),
            "discount_pct": round(_f(p.get("discount_percentage")), 1),
            "stock": stock_by_prod.get(pid, _i(p.get("inventory_quantity"))),
            "units_sold": units,
            "revenue": round(rev, 2),
            "qa_score": round(qa, 1) if qa > 0 else None,
            "images": img_count.get(pid, 0) + (1 if p.get("primary_image") else 0),
            "media_status": media_status_by_prod.get(pid, "—"),
            "social_status": _s(p.get("social_media_status"), "—"),
            "bestseller": _b(p.get("bestseller")),
            "featured": _b(p.get("featured")) or (pid in featured_ids),
            "new_arrival": _b(p.get("new_arrival")),
            "limited_edition": _b(p.get("limited_edition")),
            "is_live": _b(p.get("is_live")),
            "status": _s(p.get("status"), "Active" if _b(p.get("is_active")) else "Inactive"),
        })

    rows.sort(key=lambda r: (r["revenue"], r["units_sold"]), reverse=True)

    base["kpis"] = {
        "total_products": len(products),
        "live_products": sum(1 for p in products if _b(p.get("is_live"))),
        "collections_count": len(collections),
        "bestsellers": sum(1 for p in products if _b(p.get("bestseller"))),
        "featured_count": sum(1 for p in products if _b(p.get("featured"))),
        "new_arrivals": sum(1 for p in products if _b(p.get("new_arrival"))),
        "limited_editions": sum(1 for p in products if _b(p.get("limited_edition"))),
        "avg_qa_score": round(sum(qa_scores) / len(qa_scores), 1) if qa_scores else 0.0,
        "total_units_sold": sum(r["units_sold"] for r in rows),
        "total_product_revenue": round(sum(r["revenue"] for r in rows), 2),
        "social_promo_enabled": sum(1 for p in products if _b(p.get("growth_social_promotion"))),
        "video_shoot_enabled": sum(1 for p in products if _b(p.get("growth_video_shoot"))),
    }
    base["charts"] = {
        "revenue_by_category": _sorted_counts(cat_rev, 10),
        "revenue_by_collection": _sorted_counts(coll_rev, 10),
        "media_jobs_status": _sorted_counts(_count_field(media_jobs, "status", "Unknown"), 8),
        "social_status": _sorted_counts(_count_field(products, "social_media_status", "Not Set"), 8),
    }
    base["products"] = rows
    base["collections"] = [
        {
            "id": c.get("id"),
            "name": _s(c.get("name")),
            "slug": _s(c.get("slug")),
            "category": _s(c.get("category"), "—"),
            "item_count": _i(c.get("item_count")),
            "revenue": round(coll_rev.get(_s(c.get("name")), 0.0), 2),
            "created_at": _day(c.get("created_at")),
        }
        for c in collections
    ]
    return base


# ---------------------------------------------------------------------------
# 4. Fashion Orders (Orders, Shipments, Payments, Returns)
# ---------------------------------------------------------------------------

def get_orders(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["orders_order", "orders_orderitem", "payments_payment", "orders_shipment", "orders_returnrequest"])
    if not base["connected"]:
        return base

    orders = [o for o in _fetch_table(eng, schema, "orders_order", _COLS_ORDER) if _in_range(o.get("created_at"), start, end)]
    order_ids = {str(o.get("id")) for o in orders}
    items = _fetch_table(eng, schema, "orders_orderitem", _COLS_ORDERITEM)
    shipments = _fetch_table(eng, schema, "orders_shipment", _COLS_SHIPMENT)
    payments = [p for p in _fetch_table(eng, schema, "payments_payment", _COLS_PAYMENT) if _in_range(p.get("created_at"), start, end)]
    returns = [r for r in _fetch_table(eng, schema, "orders_returnrequest", _COLS_RETURN) if _in_range(r.get("created_at"), start, end)]
    ret_items = _fetch_table(eng, schema, "orders_returnrequestitem", _COLS_RETURN_ITEM)
    ret_imgs = _fetch_table(eng, schema, "orders_returnrequestimage", _COLS_RETURN_IMG)

    item_qty_by_order: dict[str, int] = defaultdict(int)
    for it in items:
        item_qty_by_order[str(it.get("order_id"))] += _i(it.get("quantity"))

    ship_by_order: dict[str, dict[str, Any]] = {}
    for sh in shipments:
        ship_by_order[str(sh.get("order_id"))] = sh

    ret_qty_by_req: dict[str, int] = defaultdict(int)
    for ri in ret_items:
        ret_qty_by_req[str(ri.get("return_request_id"))] += _i(ri.get("quantity"))

    ret_img_by_req: dict[str, int] = defaultdict(int)
    for rim in ret_imgs:
        ret_img_by_req[str(rim.get("return_request_id"))] += 1

    paid_orders = [o for o in orders if _is_paid_order(o)]
    refund_total = sum(_f(r.get("refund_amount")) for r in returns)
    open_returns = sum(1 for r in returns if _s(r.get("status")).lower() in _RETURN_OPEN_STATUSES)

    base["kpis"] = {
        "total_orders": len(orders),
        "paid_orders": len(paid_orders),
        "gross_order_value": round(sum(_f(o.get("total")) for o in orders), 2),
        "paid_gmv": round(sum(_f(o.get("total")) for o in paid_orders), 2),
        "total_shipping": round(sum(_f(o.get("shipping")) for o in orders), 2),
        "total_discounts": round(sum(_f(o.get("discount")) for o in orders), 2),
        "shipments_count": len([s for s in shipments if not order_ids or str(s.get("order_id")) in order_ids]),
        "return_requests": len(returns),
        "open_returns": open_returns,
        "refund_amount": round(refund_total, 2),
        "payments_captured": sum(1 for p in payments if _s(p.get("status")).lower() in _PAID_STATUSES),
        "payments_failed": sum(1 for p in payments if _s(p.get("status")).lower() in _CANCEL_STATUSES),
    }
    base["charts"] = {
        "order_status": _sorted_counts(_count_field(orders, "order_status", "Unknown"), 10),
        "payment_status": _sorted_counts(_count_field(orders, "payment_status", "Unknown"), 10),
        "courier_split": _sorted_counts(_count_field(shipments, "courier", "Unknown"), 10),
        "return_reasons": _sorted_counts(_count_field(returns, "reason", "Unspecified"), 10),
    }
    base["orders"] = [
        {
            "order_number": _s(o.get("order_number")),
            "date": _day(o.get("created_at")),
            "customer": _s(o.get("shipping_full_name"), "—"),
            "city": _s(o.get("shipping_city"), "—"),
            "state": _s(o.get("shipping_state"), "—"),
            "units": item_qty_by_order.get(str(o.get("id")), 0),
            "subtotal": round(_f(o.get("subtotal")), 2),
            "discount": round(_f(o.get("discount")), 2),
            "shipping": round(_f(o.get("shipping")), 2),
            "total": round(_f(o.get("total")), 2),
            "payment_method": _s(o.get("payment_method"), "—"),
            "payment_status": _s(o.get("payment_status"), "—"),
            "order_status": _s(o.get("order_status"), "—"),
            "tracking_number": _s((ship_by_order.get(str(o.get("id"))) or {}).get("tracking_number"), "—"),
            "courier": _s((ship_by_order.get(str(o.get("id"))) or {}).get("courier"), "—"),
            "estimated_delivery": _day(o.get("estimated_delivery")),
        }
        for o in sorted(orders, key=lambda x: _s(x.get("created_at")), reverse=True)
    ]
    base["shipments"] = [
        {
            "tracking_number": _s(s.get("tracking_number"), "—"),
            "order_number": _s(s.get("order_number"), "—"),
            "customer": _s(s.get("customer_name"), "—"),
            "courier": _s(s.get("courier"), "—"),
            "status": _s(s.get("status"), "—"),
            "origin_hub": _s(s.get("origin_hub"), "—"),
            "destination_hub": _s(s.get("destination_hub"), "—"),
            "expected_delivery": _day(s.get("expected_delivery")),
            "updated_at": _day(s.get("updated_at")),
        }
        for s in sorted(shipments, key=lambda x: _s(x.get("updated_at") or x.get("created_at")), reverse=True)
    ]
    base["payments"] = [
        {
            "payment_id": _s(p.get("payment_id"), "—"),
            "gateway_order_id": _s(p.get("gateway_order_id"), "—"),
            "gateway": _s(p.get("gateway"), "—"),
            "amount": round(_f(p.get("amount")), 2),
            "currency": _s(p.get("currency"), "INR"),
            "status": _s(p.get("status"), "—"),
            "order_id": p.get("order_id"),
            "date": _day(p.get("created_at")),
        }
        for p in sorted(payments, key=lambda x: _s(x.get("created_at")), reverse=True)
    ]
    base["returns"] = [
        {
            "id": r.get("id"),
            "order_id": r.get("order_id"),
            "customer": _s(r.get("pickup_full_name"), "—"),
            "city": _s(r.get("pickup_city"), "—"),
            "reason": _s(r.get("reason"), "—"),
            "status": _s(r.get("status"), "—"),
            "items_qty": ret_qty_by_req.get(str(r.get("id")), 0),
            "proof_images": ret_img_by_req.get(str(r.get("id")), 0),
            "refund_amount": round(_f(r.get("refund_amount")), 2),
            "stock_restored_at": _day(r.get("stock_restored_at")),
            "refunded_at": _day(r.get("refunded_at")),
            "created_at": _day(r.get("created_at")),
        }
        for r in sorted(returns, key=lambda x: _s(x.get("created_at")), reverse=True)
    ]
    return base


# ---------------------------------------------------------------------------
# 5. Fashion Customers (Customers, Addresses, Carts, Wishlists)
# ---------------------------------------------------------------------------

def get_customers(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["accounts_customer", "orders_order", "cart_cartitem", "wishlist_wishlistitem"])
    if not base["connected"]:
        return base

    customers = _fetch_table(eng, schema, "accounts_customer", _COLS_CUSTOMER)
    addresses = _fetch_table(eng, schema, "accounts_customeraddress", _COLS_ADDRESS)
    orders = [o for o in _fetch_table(eng, schema, "orders_order", _COLS_ORDER) if _in_range(o.get("created_at"), start, end)]
    carts = _fetch_table(eng, schema, "cart_cart", _COLS_CART)
    cart_items = _fetch_table(eng, schema, "cart_cartitem", _COLS_CARTITEM)
    wishlists = _fetch_table(eng, schema, "wishlist_wishlist", _COLS_WISHLIST)
    wishlist_items = _fetch_table(eng, schema, "wishlist_wishlistitem", _COLS_WISHLIST_ITEM)
    products = _fetch_table(eng, schema, "product", _COLS_PRODUCT)
    p_map, _ = _build_product_lookup(products, [])

    addr_by_cust: dict[str, dict[str, Any]] = {}
    for a in addresses:
        cid = str(a.get("customer_id"))
        if cid not in addr_by_cust or _b(a.get("is_default")):
            addr_by_cust[cid] = a

    stats_by_user: dict[str, dict[str, Any]] = defaultdict(lambda: {"orders": 0, "paid_orders": 0, "spend": 0.0, "last_order": "", "name": ""})
    for o in orders:
        uid = str(o.get("user_id") or o.get("user_id_string") or o.get("shipping_email") or "")
        if not uid:
            continue
        st = stats_by_user[uid]
        st["orders"] += 1
        d = _day(o.get("created_at"))
        if d > st["last_order"]:
            st["last_order"] = d
        if not st["name"]:
            st["name"] = _s(o.get("shipping_full_name"))
        if _is_paid_order(o):
            st["paid_orders"] += 1
            st["spend"] += _f(o.get("total"))

    city_counts: dict[str, int] = defaultdict(int)
    gender_counts: dict[str, int] = defaultdict(int)
    customer_rows = []
    repeat_buyers = 0
    total_spend = 0.0
    for c in customers:
        uid = str(c.get("user_id") or "")
        addr = addr_by_cust.get(str(c.get("id"))) or {}
        st = stats_by_user.get(uid, {"orders": 0, "paid_orders": 0, "spend": 0.0, "last_order": "", "name": ""})
        city = _s(c.get("city")) or _s(addr.get("city"), "Unknown")
        state = _s(c.get("state")) or _s(addr.get("state"), "—")
        gender = _s(c.get("gender"), "Unspecified")
        city_counts[city] += 1
        gender_counts[gender] += 1
        if st["paid_orders"] > 1:
            repeat_buyers += 1
        total_spend += st["spend"]
        customer_rows.append({
            "id": c.get("id"),
            "name": _s(addr.get("full_name")) or st["name"] or f"Customer #{c.get('id')}",
            "phone": _s(c.get("phone_number"), "—"),
            "city": city,
            "state": state,
            "gender": gender,
            "verified": _b(c.get("is_verified")),
            "orders": st["orders"],
            "paid_orders": st["paid_orders"],
            "total_spend": round(st["spend"], 2),
            "last_order": st["last_order"] or "—",
            "joined": _day(c.get("created_at")),
        })

    customer_rows.sort(key=lambda r: r["total_spend"], reverse=True)

    # Cart & Wishlist demand
    cart_val = sum(_f(ci.get("price")) * _i(ci.get("quantity")) for ci in cart_items)
    cart_prod_agg: dict[str, dict[str, Any]] = defaultdict(lambda: {"product": "", "qty": 0, "value": 0.0, "users": set()})
    for ci in cart_items:
        pid = str(ci.get("product_id"))
        p = p_map.get(pid)
        agg = cart_prod_agg[pid]
        agg["product"] = _s(ci.get("product_name")) or (_s(p.get("product_name")) if p else f"Product #{pid}")
        agg["qty"] += _i(ci.get("quantity"))
        agg["value"] += _f(ci.get("price")) * _i(ci.get("quantity"))
        if ci.get("user_id") is not None:
            agg["users"].add(str(ci.get("user_id")))

    top_carts = [
        {"product_id": pid, "product": v["product"], "units_in_carts": v["qty"], "shoppers": len(v["users"]), "cart_value": round(v["value"], 2)}
        for pid, v in sorted(cart_prod_agg.items(), key=lambda kv: kv[1]["value"], reverse=True)[:50]
    ]

    wish_counts: dict[str, int] = defaultdict(int)
    for w in wishlists:
        wish_counts[str(w.get("product_id"))] += 1
    for wi in wishlist_items:
        wish_counts[str(wi.get("product_id"))] += 1
    top_wishlisted = [
        {
            "product_id": pid,
            "product": _s((p_map.get(pid) or {}).get("product_name"), f"Product #{pid}"),
            "sku": _s((p_map.get(pid) or {}).get("sku"), "—"),
            "category": _s((p_map.get(pid) or {}).get("category"), "—"),
            "selling_price": round(_f((p_map.get(pid) or {}).get("selling_price")), 2),
            "wishlist_count": cnt,
        }
        for pid, cnt in sorted(wish_counts.items(), key=lambda kv: kv[1], reverse=True)[:50]
    ]

    active_buyers = sum(1 for r in customer_rows if r["paid_orders"] > 0)
    base["kpis"] = {
        "total_customers": len(customers),
        "verified_customers": sum(1 for c in customers if _b(c.get("is_verified"))),
        "active_buyers": active_buyers,
        "repeat_buyers": repeat_buyers,
        "repeat_rate_pct": round((repeat_buyers / active_buyers * 100.0) if active_buyers else 0.0, 1),
        "avg_ltv": round((total_spend / active_buyers) if active_buyers else 0.0, 2),
        "active_carts": len(carts),
        "cart_items_count": sum(_i(ci.get("quantity")) for ci in cart_items),
        "abandoned_cart_value": round(cart_val, 2),
        "wishlist_signals": len(wishlists) + len(wishlist_items),
    }
    base["charts"] = {
        "customers_by_city": _sorted_counts(city_counts, 10),
        "customers_by_gender": _sorted_counts(gender_counts, 6),
    }
    base["customers"] = customer_rows
    base["cart_items"] = top_carts
    base["wishlist_demand"] = top_wishlisted
    return base


# ---------------------------------------------------------------------------
# 6. Fashion Inventory (Stock Matrix, Online vs Offline, Alerts)
# ---------------------------------------------------------------------------

def get_inventory() -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["product", "product_size_stock"])
    if not base["connected"]:
        return base

    products = _fetch_table(eng, schema, "product", _COLS_PRODUCT)
    designers = _fetch_table(eng, schema, "designer", _COLS_DESIGNER)
    size_rows = _fetch_table(eng, schema, "product_size_stock", _COLS_SIZE_STOCK)
    p_map, d_map = _build_product_lookup(products, designers)

    online_by_prod: dict[str, int] = defaultdict(int)
    offline_by_prod: dict[str, int] = defaultdict(int)
    size_totals: dict[str, dict[str, int]] = defaultdict(lambda: {"online": 0, "offline": 0})
    matrix_rows = []
    for sr in size_rows:
        pid = str(sr.get("product_id"))
        p = p_map.get(pid)
        on_q = _i(sr.get("online_quantity"))
        off_q = _i(sr.get("offline_quantity"))
        sz = _s(sr.get("size"), "Free")
        online_by_prod[pid] += on_q
        offline_by_prod[pid] += off_q
        size_totals[sz]["online"] += on_q
        size_totals[sz]["offline"] += off_q
        matrix_rows.append({
            "sku": _s((p or {}).get("sku"), "—"),
            "product": _s((p or {}).get("product_name"), f"Product #{pid}"),
            "collection": _s((p or {}).get("collection"), "—"),
            "size": sz,
            "online_qty": on_q,
            "offline_qty": off_q,
            "total_qty": on_q + off_q,
            "updated_at": _day(sr.get("updated_at")),
        })

    stock_rows = []
    alerts = []
    loc_stock: dict[str, int] = defaultdict(int)
    total_online = total_offline = total_reserved = total_damaged = total_quarantined = total_in_transit = total_returned = 0
    total_valuation = 0.0
    low_count = oos_count = 0
    for p in products:
        pid = str(p.get("id"))
        on_q = online_by_prod.get(pid, 0)
        off_q = offline_by_prod.get(pid, 0)
        inv_qty = (on_q + off_q) if (pid in online_by_prod or pid in offline_by_prod) else _i(p.get("inventory_quantity"))
        thr = _i(p.get("low_stock_threshold")) or 5
        sp = _f(p.get("selling_price"))
        res_q = _i(p.get("reserved_quantity"))
        dmg_q = _i(p.get("damaged_quantity"))
        qua_q = _i(p.get("quarantined_quantity"))
        trn_q = _i(p.get("in_transit_quantity"))
        ret_q = _i(p.get("returned_quantity"))
        loc = _s(p.get("fulfilment_location"), "Unassigned")
        loc_stock[loc] += inv_qty
        total_online += on_q
        total_offline += off_q
        total_reserved += res_q
        total_damaged += dmg_q
        total_quarantined += qua_q
        total_in_transit += trn_q
        total_returned += ret_q
        total_valuation += inv_qty * sp

        health = "Healthy"
        if inv_qty <= 0:
            health = "Out of Stock"
            oos_count += 1
        elif inv_qty <= thr:
            health = "Low Stock"
            low_count += 1

        row = {
            "sku": _s(p.get("sku"), "—"),
            "product": _s(p.get("product_name"), "—"),
            "designer": _designer_label(d_map.get(str(p.get("designer_id")))),
            "collection": _s(p.get("collection"), "—"),
            "location": loc,
            "online_qty": on_q,
            "offline_qty": off_q,
            "total_qty": inv_qty,
            "threshold": thr,
            "reserved": res_q,
            "in_transit": trn_q,
            "damaged": dmg_q,
            "quarantined": qua_q,
            "returned": ret_q,
            "selling_price": round(sp, 2),
            "stock_value": round(inv_qty * sp, 2),
            "health": health,
        }
        stock_rows.append(row)
        if health != "Healthy":
            alerts.append(row)

    stock_rows.sort(key=lambda r: r["total_qty"])
    alerts.sort(key=lambda r: r["total_qty"])

    base["kpis"] = {
        "total_skus": len(products),
        "total_units": sum(r["total_qty"] for r in stock_rows),
        "online_units": total_online,
        "offline_units": total_offline,
        "low_stock_skus": low_count,
        "out_of_stock_skus": oos_count,
        "reserved_units": total_reserved,
        "in_transit_units": total_in_transit,
        "damaged_units": total_damaged,
        "quarantined_units": total_quarantined,
        "returned_units": total_returned,
        "inventory_valuation": round(total_valuation, 2),
    }
    base["charts"] = {
        "by_size": [
            {"label": sz, "online": vals["online"], "offline": vals["offline"], "value": vals["online"] + vals["offline"]}
            for sz, vals in sorted(size_totals.items())
        ],
        "by_location": _sorted_counts(loc_stock, 10),
    }
    base["stock"] = stock_rows
    base["size_matrix"] = matrix_rows
    base["alerts"] = alerts
    return base


# ---------------------------------------------------------------------------
# 7. Fashion Showrooms (Appointments, Offline Plan Requests, Offline Credits)
# ---------------------------------------------------------------------------

def get_showrooms(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["showroom_appointments", "offline_plan_request", "offline_fashion_credit"])
    if not base["connected"]:
        return base

    appts = [a for a in _fetch_table(eng, schema, "showroom_appointments", _COLS_APPT) if _in_range(a.get("preferred_date") or a.get("created_at"), start, end)]
    reqs = [r for r in _fetch_table(eng, schema, "offline_plan_request", _COLS_OFFLINE_REQ) if _in_range(r.get("created_at"), start, end)]
    plans = _fetch_table(eng, schema, "offline_fashion_credit", _COLS_OFFLINE_PLAN)
    designers = _fetch_table(eng, schema, "designer", _COLS_DESIGNER)
    wallets = _fetch_table(eng, schema, "designer_credit_wallet", _COLS_CREDIT_WALLET)
    _, d_map = _build_product_lookup([], designers)

    total_guests = sum(_i(a.get("guest_count")) or 1 for a in appts)
    pending_reqs = [r for r in reqs if _s(r.get("status")).lower() in {"pending", "requested", "open", "submitted", ""}]

    base["kpis"] = {
        "total_appointments": len(appts),
        "total_guests": total_guests,
        "confirmed_appointments": sum(1 for a in appts if _s(a.get("status")).lower() in {"confirmed", "scheduled", "approved"}),
        "completed_appointments": sum(1 for a in appts if _s(a.get("status")).lower() in {"completed", "visited", "done"}),
        "cancelled_no_show": sum(1 for a in appts if _s(a.get("status")).lower() in {"cancelled", "canceled", "no_show", "no-show"}),
        "offline_plan_requests": len(reqs),
        "pending_plan_requests": len(pending_reqs),
        "pending_request_value": round(sum(_f(r.get("price")) for r in pending_reqs), 2),
        "active_offline_plans": sum(1 for p in plans if _b(p.get("is_active"))),
        "total_offline_credits_balance": round(sum(_f(w.get("offline_credits")) for w in wallets), 2),
    }
    base["charts"] = {
        "appointment_status": _sorted_counts(_count_field(appts, "status", "Unknown"), 8),
        "service_interest": _sorted_counts(_count_field(appts, "service_interest", "Unspecified"), 10),
        "plan_request_status": _sorted_counts(_count_field(reqs, "status", "Unknown"), 8),
    }
    base["appointments"] = [
        {
            "id": a.get("id"),
            "full_name": _s(a.get("full_name"), "—"),
            "phone": _s(a.get("phone"), "—"),
            "email": _s(a.get("email"), "—"),
            "preferred_date": _day(a.get("preferred_date")),
            "preferred_time": _s(a.get("preferred_time"), "—"),
            "guest_count": _i(a.get("guest_count")) or 1,
            "pet_name": _s(a.get("pet_name"), "—"),
            "pet_breed": _s(a.get("pet_breed"), "—"),
            "service_interest": _s(a.get("service_interest"), "—"),
            "status": _s(a.get("status"), "—"),
        }
        for a in sorted(appts, key=lambda x: _s(x.get("preferred_date") or x.get("created_at")), reverse=True)
    ]
    base["plan_requests"] = [
        {
            "id": r.get("id"),
            "designer": _designer_label(d_map.get(str(r.get("designer_id")))),
            "plan_name": _s(r.get("plan_name"), "—"),
            "price": round(_f(r.get("price")), 2),
            "status": _s(r.get("status"), "—"),
            "requested_at": _day(r.get("created_at")),
        }
        for r in sorted(reqs, key=lambda x: _s(x.get("created_at")), reverse=True)
    ]
    base["offline_plans"] = [
        {
            "plan": _s(p.get("plan")),
            "membership_price": round(_f(p.get("membership_price")), 2),
            "original_price": round(_f(p.get("original_membership_price")), 2),
            "credit_points": _i(p.get("credit_points")),
            "included_catalogue": _i(p.get("included_catalogue")),
            "per_showroom": _i(p.get("per_showroom")),
            "average_sku": _i(p.get("average_sku")),
            "min_days": _i(p.get("min_days")),
            "is_active": _b(p.get("is_active")),
        }
        for p in plans
    ]
    return base


# ---------------------------------------------------------------------------
# 8. Online Fashion Sales
# ---------------------------------------------------------------------------

def get_online_sales(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["orders_order", "payments_payment", "online_fashion_credit", "daily_featured_selection"])
    if not base["connected"]:
        return base

    orders = [o for o in _fetch_table(eng, schema, "orders_order", _COLS_ORDER) if _in_range(o.get("created_at"), start, end)]
    paid_orders = [o for o in orders if _is_paid_order(o)]
    paid_ids = {str(o.get("id")) for o in paid_orders}
    items = _fetch_table(eng, schema, "orders_orderitem", _COLS_ORDERITEM)
    products = _fetch_table(eng, schema, "product", _COLS_PRODUCT)
    payments = [p for p in _fetch_table(eng, schema, "payments_payment", _COLS_PAYMENT) if _in_range(p.get("created_at"), start, end)]
    online_plans = _fetch_table(eng, schema, "online_fashion_credit", _COLS_ONLINE_PLAN)
    featured_sel = _fetch_table(eng, schema, "daily_featured_selection", _COLS_FEATURED)
    carts = _fetch_table(eng, schema, "cart_cartitem", _COLS_CARTITEM)
    wallets = _fetch_table(eng, schema, "designer_credit_wallet", _COLS_CREDIT_WALLET)

    p_map, _ = _build_product_lookup(products, [])
    featured_ids = {str(f.get("product_id")) for f in featured_sel if _in_range(f.get("selection_date") or f.get("created_at"), start, end)}

    daily_rev: dict[str, float] = defaultdict(float)
    pay_gateway_rev: dict[str, float] = defaultdict(float)
    for o in paid_orders:
        d = _day(o.get("created_at"))
        if d:
            daily_rev[d] += _f(o.get("total"))
    for p in payments:
        if _s(p.get("status")).lower() in _PAID_STATUSES:
            pay_gateway_rev[_s(p.get("gateway"), "Unknown")] += _f(p.get("amount"))

    featured_rev = 0.0
    non_featured_rev = 0.0
    online_channel_rev = 0.0
    for it in items:
        if str(it.get("order_id")) not in paid_ids:
            continue
        pid = str(it.get("product_id"))
        amt = _f(it.get("total")) or (_f(it.get("price")) * _i(it.get("quantity")))
        if pid in featured_ids:
            featured_rev += amt
        else:
            non_featured_rev += amt
        if _is_online_product(p_map.get(pid)):
            online_channel_rev += amt

    cart_value = sum(_f(ci.get("price")) * _i(ci.get("quantity")) for ci in carts)
    online_gmv = sum(_f(o.get("total")) for o in paid_orders)
    base["kpis"] = {
        "online_gmv": round(online_gmv, 2),
        "paid_orders": len(paid_orders),
        "aov": round(online_gmv / len(paid_orders), 2) if paid_orders else 0.0,
        "online_channel_rev": round(online_channel_rev, 2),
        "featured_selections": len(featured_ids),
        "featured_revenue": round(featured_rev, 2),
        "abandoned_cart_value": round(cart_value, 2),
        "active_online_plans": sum(1 for p in online_plans if _b(p.get("is_active"))),
        "total_online_credits_balance": round(sum(_f(w.get("online_credits")) for w in wallets), 2),
        "payment_success_rate_pct": round(
            (sum(1 for p in payments if _s(p.get("status")).lower() in _PAID_STATUSES) / len(payments) * 100.0) if payments else 0.0,
            1,
        ),
    }
    base["charts"] = {
        "daily_revenue": [{"date": k, "gmv": round(v, 2)} for k, v in sorted(daily_rev.items())],
        "gateway_revenue": _sorted_counts(pay_gateway_rev, 8),
        "featured_vs_regular": [
            {"label": "Daily Featured", "value": round(featured_rev, 2)},
            {"label": "Regular Catalog", "value": round(non_featured_rev, 2)},
        ],
    }
    base["online_plans"] = [
        {
            "plan": _s(p.get("plan")),
            "catalogue": _i(p.get("catalogue")),
            "products": _i(p.get("products")),
            "credit_points": _i(p.get("credit_points")),
            "catalogue_charge_points": _i(p.get("catalogue_charge_points")),
            "min_days": _i(p.get("min_days")),
            "is_active": _b(p.get("is_active")),
        }
        for p in online_plans
    ]
    base["featured_items"] = [
        {
            "selection_date": _day(f.get("selection_date")),
            "category": _s(f.get("category"), "—"),
            "slot_index": _i(f.get("slot_index")),
            "product": _s((p_map.get(str(f.get("product_id"))) or {}).get("product_name"), f"Product #{f.get('product_id')}"),
            "sku": _s((p_map.get(str(f.get("product_id"))) or {}).get("sku"), "—"),
            "selling_price": round(_f((p_map.get(str(f.get("product_id"))) or {}).get("selling_price")), 2),
        }
        for f in sorted(featured_sel, key=lambda x: _s(x.get("selection_date")), reverse=True)[:50]
    ]
    return base


# ---------------------------------------------------------------------------
# 9. Fashion Revenue
# ---------------------------------------------------------------------------

def get_revenue(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["orders_order", "orders_orderitem", "payments_payment"])
    if not base["connected"]:
        return base

    orders = [o for o in _fetch_table(eng, schema, "orders_order", _COLS_ORDER) if _in_range(o.get("created_at"), start, end)]
    paid_orders = [o for o in orders if _is_paid_order(o)]
    paid_ids = {str(o.get("id")) for o in paid_orders}
    items = _fetch_table(eng, schema, "orders_orderitem", _COLS_ORDERITEM)
    returns = [r for r in _fetch_table(eng, schema, "orders_returnrequest", _COLS_RETURN) if _in_range(r.get("created_at"), start, end)]
    products = _fetch_table(eng, schema, "product", _COLS_PRODUCT)
    designers = _fetch_table(eng, schema, "designer", _COLS_DESIGNER)
    p_map, d_map = _build_product_lookup(products, designers)

    subtotal = sum(_f(o.get("subtotal")) for o in paid_orders)
    discounts = sum(_f(o.get("discount")) for o in paid_orders)
    shipping = sum(_f(o.get("shipping")) for o in paid_orders)
    gross = sum(_f(o.get("total")) for o in paid_orders)
    refunds = sum(_f(r.get("refund_amount")) for r in returns)

    by_designer: dict[str, float] = defaultdict(float)
    by_category: dict[str, float] = defaultdict(float)
    by_collection: dict[str, float] = defaultdict(float)
    by_gst: dict[str, float] = defaultdict(float)
    for it in items:
        if str(it.get("order_id")) not in paid_ids:
            continue
        p = p_map.get(str(it.get("product_id")))
        amt = _f(it.get("total")) or (_f(it.get("price")) * _i(it.get("quantity")))
        if p:
            by_designer[_designer_label(d_map.get(str(p.get("designer_id"))))] += amt
            by_category[_s(p.get("category"), "Uncategorized")] += amt
            by_collection[_s(p.get("collection"), "Unassigned")] += amt
            gst = _s(p.get("gst_rate"))
            by_gst[f"{gst}% GST" if gst else "No GST Set"] += amt

    by_city: dict[str, float] = defaultdict(float)
    by_method: dict[str, float] = defaultdict(float)
    daily: dict[str, float] = defaultdict(float)
    for o in paid_orders:
        by_city[_s(o.get("shipping_city"), "Unknown")] += _f(o.get("total"))
        by_method[_s(o.get("payment_method"), "Unknown")] += _f(o.get("total"))
        d = _day(o.get("created_at"))
        if d:
            daily[d] += _f(o.get("total"))

    base["kpis"] = {
        "subtotal": round(subtotal, 2),
        "discounts": round(discounts, 2),
        "shipping": round(shipping, 2),
        "gross_revenue": round(gross, 2),
        "refunds": round(refunds, 2),
        "net_revenue": round(gross - refunds, 2),
        "paid_orders": len(paid_orders),
        "discount_rate_pct": round((discounts / subtotal * 100.0) if subtotal else 0.0, 1),
    }
    base["charts"] = {
        "daily_revenue": [{"date": k, "gmv": round(v, 2)} for k, v in sorted(daily.items())],
        "by_designer": _sorted_counts(by_designer, 12),
        "by_category": _sorted_counts(by_category, 10),
        "by_collection": _sorted_counts(by_collection, 10),
        "by_city": _sorted_counts(by_city, 10),
        "by_payment_method": _sorted_counts(by_method, 8),
        "by_gst_rate": _sorted_counts(by_gst, 8),
    }
    base["designer_revenue"] = [
        {"designer": k, "revenue": round(v, 2), "share_pct": round((v / gross * 100.0) if gross else 0.0, 1)}
        for k, v in sorted(by_designer.items(), key=lambda kv: kv[1], reverse=True)
    ]
    return base


# ---------------------------------------------------------------------------
# 10. Fashion Profitability (Settlements, Margin, Credits)
# ---------------------------------------------------------------------------

def get_profitability(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["orders_settlement", "designer", "designer_credit_statement"])
    if not base["connected"]:
        return base

    settlements = [s for s in _fetch_table(eng, schema, "orders_settlement", _COLS_SETTLEMENT) if _in_range(s.get("created_at"), start, end)]
    designers = _fetch_table(eng, schema, "designer", _COLS_DESIGNER)
    returns = [r for r in _fetch_table(eng, schema, "orders_returnrequest", _COLS_RETURN) if _in_range(r.get("created_at"), start, end)]
    stmts = [c for c in _fetch_table(eng, schema, "designer_credit_statement", _COLS_CREDIT_STMT) if _in_range(c.get("created_at"), start, end)]
    _, d_map = _build_product_lookup([], designers)

    normal = [s for s in settlements if not _b(s.get("is_reversal"))]
    reversals = [s for s in settlements if _b(s.get("is_reversal"))]

    gmv = sum(_f(s.get("gmv")) for s in normal)
    commission = sum(_f(s.get("commission_amount")) for s in normal)
    tax = sum(_f(s.get("tax_amount")) for s in normal)
    pg_fee = sum(_f(s.get("payment_gateway_fee")) for s in normal)
    payout = sum(_f(s.get("payout_amount")) for s in normal)
    reversal_amt = sum(abs(_f(s.get("payout_amount"))) for s in reversals)
    refund_drag = sum(_f(r.get("refund_amount")) for r in returns)
    net_platform = commission - pg_fee - reversal_amt

    avg_take_rate = (sum(_f(s.get("take_rate")) for s in normal) / len(normal)) if normal else 0.0
    credit_burn = sum(abs(_f(c.get("points"))) for c in stmts if _f(c.get("points")) < 0)
    credit_added = sum(_f(c.get("points")) for c in stmts if _f(c.get("points")) > 0)
    paid_settlements = sum(_f(s.get("payout_amount")) for s in normal if _s(s.get("status")).lower() in _SETTLED_STATUSES)
    pending_settlements = sum(_f(s.get("payout_amount")) for s in normal if _s(s.get("status")).lower() not in _SETTLED_STATUSES)

    by_designer: dict[str, dict[str, Any]] = defaultdict(lambda: {"designer": "", "gmv": 0.0, "commission": 0.0, "pg_fee": 0.0, "payout": 0.0, "count": 0})
    for s in normal:
        lbl = _designer_label(d_map.get(str(s.get("designer_id"))))
        rec = by_designer[lbl]
        rec["designer"] = lbl
        rec["gmv"] += _f(s.get("gmv"))
        rec["commission"] += _f(s.get("commission_amount"))
        rec["pg_fee"] += _f(s.get("payment_gateway_fee"))
        rec["payout"] += _f(s.get("payout_amount"))
        rec["count"] += 1

    base["kpis"] = {
        "settled_gmv": round(gmv, 2),
        "commission_earned": round(commission, 2),
        "avg_take_rate_pct": round(avg_take_rate, 1),
        "payment_gateway_fees": round(pg_fee, 2),
        "tax_amount": round(tax, 2),
        "designer_payouts": round(payout, 2),
        "paid_payouts": round(paid_settlements, 2),
        "pending_payouts": round(pending_settlements, 2),
        "reversals_amount": round(reversal_amt, 2),
        "refund_drag": round(refund_drag, 2),
        "net_contribution": round(net_platform, 2),
        "net_margin_pct": round((net_platform / gmv * 100.0) if gmv else 0.0, 1),
        "credits_added": round(credit_added, 2),
        "credits_used": round(credit_burn, 2),
    }
    base["charts"] = {
        "settlement_status": _sorted_counts(_count_field(settlements, "status", "Unknown"), 8),
        "payout_channel": _sorted_counts(_count_field(settlements, "payout_channel", "Unknown"), 8),
    }
    base["settlements"] = [
        {
            "settlement_number": _s(s.get("settlement_number"), "—"),
            "designer": _designer_label(d_map.get(str(s.get("designer_id")))),
            "gmv": round(_f(s.get("gmv")), 2),
            "take_rate": round(_f(s.get("take_rate")), 1),
            "commission": round(_f(s.get("commission_amount")), 2),
            "tax": round(_f(s.get("tax_amount")), 2),
            "pg_fee": round(_f(s.get("payment_gateway_fee")), 2),
            "payout": round(_f(s.get("payout_amount")), 2),
            "is_reversal": _b(s.get("is_reversal")),
            "status": _s(s.get("status"), "—"),
            "channel": _s(s.get("payout_channel"), "—"),
            "paid_at": _day(s.get("paid_at")),
            "reconciled_at": _day(s.get("reconciled_at")),
        }
        for s in sorted(settlements, key=lambda x: _s(x.get("created_at")), reverse=True)[:100]
    ]
    base["by_designer"] = [
        {
            "designer": v["designer"],
            "settlements": v["count"],
            "gmv": round(v["gmv"], 2),
            "commission": round(v["commission"], 2),
            "pg_fee": round(v["pg_fee"], 2),
            "payout": round(v["payout"], 2),
            "margin_pct": round(((v["commission"] - v["pg_fee"]) / v["gmv"] * 100.0) if v["gmv"] else 0.0, 1),
        }
        for v in sorted(by_designer.values(), key=lambda x: x["commission"], reverse=True)
    ]
    return base


# ---------------------------------------------------------------------------
# 11. Designers, KYC, Credits & Comms (bonus sub-view inside Fashion Dashboard)
# ---------------------------------------------------------------------------

def get_designers() -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["designer", "designer_credit_wallet"])
    if not base["connected"]:
        return base

    designers = _fetch_table(eng, schema, "designer", _COLS_DESIGNER)
    banks = _fetch_table(eng, schema, "designer_account_details", _COLS_DESIGNER_BANK)
    wallets = _fetch_table(eng, schema, "designer_credit_wallet", _COLS_CREDIT_WALLET)
    stmts = _fetch_table(eng, schema, "designer_credit_statement", _COLS_CREDIT_STMT)
    emails = _fetch_table(eng, schema, "designers_designeremail", _COLS_DESIGNER_EMAIL)
    email_notifs = _fetch_table(eng, schema, "designers_designeremailnotification", _COLS_DESIGNER_EMAIL_NOTIF)

    bank_by_d = {str(b.get("designer_id")): b for b in banks}
    wallet_by_d = {str(w.get("designer_id")): w for w in wallets}
    _, d_map = _build_product_lookup([], designers)

    rows = []
    for d in designers:
        did = str(d.get("id"))
        b = bank_by_d.get(did) or {}
        w = wallet_by_d.get(did) or {}
        rows.append({
            "designer_code": _s(d.get("designer_code"), f"D-{did}"),
            "brand_name": _designer_label(d),
            "owner_name": _s(d.get("owner_name"), "—"),
            "city": _s(d.get("city"), "—"),
            "category": _s(d.get("primary_category"), "—"),
            "tier": _s(d.get("tier"), "—"),
            "stage": _s(d.get("stage"), "—"),
            "kyc_status": _s(d.get("kyc_status"), "Pending"),
            "contract_signed": _b(d.get("contract_signed")),
            "contract_end": _day(d.get("contract_end_date")),
            "bank_verified": _b(b.get("is_verified")),
            "account_masked": _mask_last4(b.get("account_number")),
            "take_rate": round(_f(d.get("take_rate")), 1),
            "health_score": round(_f(d.get("health_score")), 1),
            "renewal_likelihood": _s(d.get("renewal_likelihood"), "—"),
            "monthly_gmv": round(_f(d.get("monthly_gmv")), 2),
            "lifetime_gmv": round(_f(d.get("lifetime_gmv")), 2),
            "online_credits": round(_f(w.get("online_credits")), 1),
            "offline_credits": round(_f(w.get("offline_credits")), 1),
            "sales_owner": _s(d.get("sales_owner"), "—"),
            "next_followup": _day(d.get("next_followup_date")),
            "is_active": _b(d.get("is_active")),
        })

    rows.sort(key=lambda r: r["lifetime_gmv"], reverse=True)

    base["kpis"] = {
        "total_designers": len(designers),
        "active_designers": sum(1 for d in designers if _b(d.get("is_active"))),
        "kyc_pending": sum(1 for d in designers if _s(d.get("kyc_status")).lower() in _KYC_PENDING_STATUSES),
        "contracts_signed": sum(1 for d in designers if _b(d.get("contract_signed"))),
        "bank_verified": sum(1 for b in banks if _b(b.get("is_verified"))),
        "total_online_credits": round(sum(_f(w.get("online_credits")) for w in wallets), 1),
        "total_offline_credits": round(sum(_f(w.get("offline_credits")) for w in wallets), 1),
        "emails_failed": sum(1 for e in emails if _s(e.get("status")).lower() in {"failed", "error"})
            + sum(1 for e in email_notifs if _s(e.get("status")).lower() in {"failed", "error"}),
    }
    base["charts"] = {
        "by_stage": _sorted_counts(_count_field(designers, "stage", "Unknown"), 10),
        "by_kyc": _sorted_counts(_count_field(designers, "kyc_status", "Pending"), 8),
        "by_tier": _sorted_counts(_count_field(designers, "tier", "Unassigned"), 8),
    }
    base["designers"] = rows
    base["credit_statements"] = [
        {
            "date": _s(c.get("date_str")) or _day(c.get("created_at")),
            "designer": _designer_label(d_map.get(str(c.get("designer_id")))),
            "channel": _s(c.get("channel"), "—"),
            "description": _s(c.get("description"), "—"),
            "points": round(_f(c.get("points")), 1),
        }
        for c in sorted(stmts, key=lambda x: _s(x.get("created_at")), reverse=True)[:100]
    ]
    return base


# ---------------------------------------------------------------------------
# 12. Designer Credits & Plans
# ---------------------------------------------------------------------------

def get_credits(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["designer_credit_wallet", "designer_credit_statement", "online_fashion_credit", "offline_fashion_credit"])
    if not base["connected"]:
        return base

    designers = _fetch_table(eng, schema, "designer", _COLS_DESIGNER)
    wallets = _fetch_table(eng, schema, "designer_credit_wallet", _COLS_CREDIT_WALLET)
    stmts = [c for c in _fetch_table(eng, schema, "designer_credit_statement", _COLS_CREDIT_STMT) if _in_range(c.get("created_at"), start, end)]
    online_plans = _fetch_table(eng, schema, "online_fashion_credit", _COLS_ONLINE_PLAN)
    offline_plans = _fetch_table(eng, schema, "offline_fashion_credit", _COLS_OFFLINE_PLAN)
    reqs = [r for r in _fetch_table(eng, schema, "offline_plan_request", _COLS_OFFLINE_REQ) if _in_range(r.get("created_at"), start, end)]
    _, d_map = _build_product_lookup([], designers)

    total_on = sum(_f(w.get("online_credits")) for w in wallets)
    total_off = sum(_f(w.get("offline_credits")) for w in wallets)
    total_used = sum(_f(w.get("points_used")) for w in wallets)
    added = sum(_f(c.get("points")) for c in stmts if _f(c.get("points")) > 0)
    burned = sum(abs(_f(c.get("points"))) for c in stmts if _f(c.get("points")) < 0)
    pending_reqs = [r for r in reqs if _s(r.get("status")).lower() in {"pending", "requested", "open", "submitted", ""}]

    base["kpis"] = {
        "total_wallets": len(wallets),
        "online_credits_balance": round(total_on, 1),
        "offline_credits_balance": round(total_off, 1),
        "total_points_used": round(total_used, 1),
        "credits_added": round(added, 1),
        "credits_burned": round(burned, 1),
        "active_online_plans": sum(1 for p in online_plans if _b(p.get("is_active"))),
        "active_offline_plans": sum(1 for p in offline_plans if _b(p.get("is_active"))),
        "pending_plan_requests": len(pending_reqs),
        "pending_request_value": round(sum(_f(r.get("price")) for r in pending_reqs), 2),
    }
    base["charts"] = {
        "by_channel": _sorted_counts(_count_field(stmts, "channel", "Unspecified"), 8),
        "by_online_plan": _sorted_counts(_count_field(wallets, "online_plan", "None"), 8),
        "by_offline_plan": _sorted_counts(_count_field(wallets, "offline_plan", "None"), 8),
        "request_status": _sorted_counts(_count_field(reqs, "status", "Unknown"), 8),
    }
    base["wallets"] = [
        {
            "designer": _designer_label(d_map.get(str(w.get("designer_id")))),
            "online_plan": _s(w.get("online_plan"), "—"),
            "online_credits": round(_f(w.get("online_credits")), 1),
            "offline_plan": _s(w.get("offline_plan"), "—"),
            "offline_credits": round(_f(w.get("offline_credits")), 1),
            "points_used": round(_f(w.get("points_used")), 1),
            "offline_expiry": _day(w.get("offline_pack_expiry")),
            "updated_at": _day(w.get("updated_at")),
        }
        for w in sorted(wallets, key=lambda x: _f(x.get("online_credits")) + _f(x.get("offline_credits")), reverse=True)
    ]
    base["statements"] = [
        {
            "date": _s(c.get("date_str")) or _day(c.get("created_at")),
            "designer": _designer_label(d_map.get(str(c.get("designer_id")))),
            "channel": _s(c.get("channel"), "—"),
            "description": _s(c.get("description"), "—"),
            "points": round(_f(c.get("points")), 1),
        }
        for c in sorted(stmts, key=lambda x: _s(x.get("created_at")), reverse=True)[:200]
    ]
    base["online_plans"] = [
        {"plan": _s(p.get("plan")), "catalogue": _i(p.get("catalogue")), "products": _i(p.get("products")), "credit_points": _i(p.get("credit_points")), "charge_points": _i(p.get("catalogue_charge_points")), "min_days": _i(p.get("min_days")), "is_active": _b(p.get("is_active"))}
        for p in online_plans
    ]
    base["offline_plans"] = [
        {"plan": _s(p.get("plan")), "price": round(_f(p.get("membership_price")), 2), "original_price": round(_f(p.get("original_membership_price")), 2), "credit_points": _i(p.get("credit_points")), "included_catalogue": _i(p.get("included_catalogue")), "per_showroom": _i(p.get("per_showroom")), "min_days": _i(p.get("min_days")), "is_active": _b(p.get("is_active"))}
        for p in offline_plans
    ]
    base["plan_requests"] = [
        {"id": r.get("id"), "designer": _designer_label(d_map.get(str(r.get("designer_id")))), "plan_name": _s(r.get("plan_name"), "—"), "price": round(_f(r.get("price")), 2), "status": _s(r.get("status"), "—"), "requested_at": _day(r.get("created_at"))}
        for r in sorted(reqs, key=lambda x: _s(x.get("created_at")), reverse=True)
    ]
    return base


# ---------------------------------------------------------------------------
# 13. Returns & Refunds
# ---------------------------------------------------------------------------

def get_returns(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["orders_returnrequest"])
    if not base["connected"]:
        return base

    returns = [r for r in _fetch_table(eng, schema, "orders_returnrequest", _COLS_RETURN) if _in_range(r.get("created_at"), start, end)]
    orders = _fetch_table(eng, schema, "orders_order", _COLS_ORDER)
    o_map = {str(o.get("id")): o for o in orders}
    ret_items = _fetch_table(eng, schema, "orders_returnrequestitem", _COLS_RETURN_ITEM)
    ret_imgs = _fetch_table(eng, schema, "orders_returnrequestimage", _COLS_RETURN_IMG)

    qty_by_req: dict[str, int] = defaultdict(int)
    for ri in ret_items:
        qty_by_req[str(ri.get("return_request_id"))] += _i(ri.get("quantity"))
    img_by_req: dict[str, int] = defaultdict(int)
    for rim in ret_imgs:
        img_by_req[str(rim.get("return_request_id"))] += 1

    refund_total = sum(_f(r.get("refund_amount")) for r in returns)
    open_cnt = sum(1 for r in returns if _s(r.get("status")).lower() in _RETURN_OPEN_STATUSES)
    restocked = sum(1 for r in returns if r.get("stock_restored_at"))
    refunded = sum(1 for r in returns if r.get("refunded_at") or _s(r.get("status")).lower() in _REFUND_STATUSES)
    base["kpis"] = {
        "total_requests": len(returns),
        "open_requests": open_cnt,
        "refunded_count": refunded,
        "restocked_count": restocked,
        "total_refund_amount": round(refund_total, 2),
        "avg_refund_amount": round((refund_total / len(returns)) if returns else 0.0, 2),
        "returned_units": sum(qty_by_req.get(str(r.get("id")), 0) for r in returns),
        "proof_images_total": sum(img_by_req.get(str(r.get("id")), 0) for r in returns),
    }
    base["charts"] = {
        "by_status": _sorted_counts(_count_field(returns, "status", "Unknown"), 10),
        "by_reason": _sorted_counts(_count_field(returns, "reason", "Unspecified"), 10),
        "by_city": _sorted_counts(_count_field(returns, "pickup_city", "Unknown"), 10),
    }
    base["returns"] = [
        {
            "id": r.get("id"),
            "order_number": _s((o_map.get(str(r.get("order_id"))) or {}).get("order_number"), f"#{r.get('order_id')}"),
            "customer": _s(r.get("pickup_full_name"), "—"),
            "city": _s(r.get("pickup_city"), "—"),
            "state": _s(r.get("pickup_state"), "—"),
            "reason": _s(r.get("reason"), "—"),
            "status": _s(r.get("status"), "—"),
            "qty": qty_by_req.get(str(r.get("id")), 0),
            "images": img_by_req.get(str(r.get("id")), 0),
            "refund_amount": round(_f(r.get("refund_amount")), 2),
            "received_at": _day(r.get("received_at")),
            "restocked_at": _day(r.get("stock_restored_at")),
            "refunded_at": _day(r.get("refunded_at")),
            "created_at": _day(r.get("created_at")),
        }
        for r in sorted(returns, key=lambda x: _s(x.get("created_at")), reverse=True)
    ]
    return base


# ---------------------------------------------------------------------------
# 14. Shipments & Tracking
# ---------------------------------------------------------------------------

def get_shipments(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["orders_shipment"])
    if not base["connected"]:
        return base

    shipments = [s for s in _fetch_table(eng, schema, "orders_shipment", _COLS_SHIPMENT) if _in_range(s.get("created_at") or s.get("updated_at"), start, end)]
    delivered = sum(1 for s in shipments if "deliver" in _s(s.get("status")).lower() and "fail" not in _s(s.get("status")).lower())
    in_transit = sum(1 for s in shipments if any(k in _s(s.get("status")).lower() for k in ("transit", "shipped", "dispatch", "out_for")))
    failed = sum(1 for s in shipments if any(k in _s(s.get("status")).lower() for k in ("fail", "rto", "return", "lost", "cancel")))
    base["kpis"] = {
        "total_shipments": len(shipments),
        "delivered": delivered,
        "in_transit": in_transit,
        "failed_rto": failed,
        "delivery_rate_pct": round((delivered / len(shipments) * 100.0) if shipments else 0.0, 1),
        "couriers_active": len({_s(s.get("courier")) for s in shipments if _s(s.get("courier"))}),
    }
    base["charts"] = {
        "by_status": _sorted_counts(_count_field(shipments, "status", "Unknown"), 10),
        "by_courier": _sorted_counts(_count_field(shipments, "courier", "Unknown"), 10),
        "by_destination": _sorted_counts(_count_field(shipments, "destination_hub", "Unknown"), 10),
    }
    base["shipments"] = [
        {
            "tracking_number": _s(s.get("tracking_number"), "—"),
            "order_number": _s(s.get("order_number"), "—"),
            "customer": _s(s.get("customer_name"), "—"),
            "courier": _s(s.get("courier"), "—"),
            "status": _s(s.get("status"), "—"),
            "origin_hub": _s(s.get("origin_hub"), "—"),
            "destination_hub": _s(s.get("destination_hub"), "—"),
            "expected_delivery": _day(s.get("expected_delivery")),
            "updated_at": _day(s.get("updated_at")),
        }
        for s in sorted(shipments, key=lambda x: _s(x.get("updated_at") or x.get("created_at")), reverse=True)
    ]
    return base


# ---------------------------------------------------------------------------
# 15. Payments & Gateways (signature strictly excluded)
# ---------------------------------------------------------------------------

def get_payments(start: str | None = None, end: str | None = None) -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["payments_payment"])
    if not base["connected"]:
        return base

    payments = [p for p in _fetch_table(eng, schema, "payments_payment", _COLS_PAYMENT) if _in_range(p.get("created_at"), start, end)]
    orders = _fetch_table(eng, schema, "orders_order", _COLS_ORDER)
    o_map = {str(o.get("id")): o for o in orders}

    captured = [p for p in payments if _s(p.get("status")).lower() in _PAID_STATUSES]
    failed = [p for p in payments if _s(p.get("status")).lower() in _CANCEL_STATUSES]
    refunded = [p for p in payments if _s(p.get("status")).lower() in _REFUND_STATUSES]
    gw_vol: dict[str, float] = defaultdict(float)
    for p in captured:
        gw_vol[_s(p.get("gateway"), "Unknown")] += _f(p.get("amount"))
    daily: dict[str, float] = defaultdict(float)
    for p in captured:
        d = _day(p.get("created_at"))
        if d:
            daily[d] += _f(p.get("amount"))

    base["kpis"] = {
        "total_transactions": len(payments),
        "captured_count": len(captured),
        "captured_amount": round(sum(_f(p.get("amount")) for p in captured), 2),
        "failed_count": len(failed),
        "failed_amount": round(sum(_f(p.get("amount")) for p in failed), 2),
        "refunded_amount": round(sum(_f(p.get("amount")) for p in refunded), 2),
        "success_rate_pct": round((len(captured) / len(payments) * 100.0) if payments else 0.0, 1),
    }
    base["charts"] = {
        "daily_captured": [{"date": k, "gmv": round(v, 2)} for k, v in sorted(daily.items())],
        "by_gateway": _sorted_counts(gw_vol, 8),
        "by_status": _sorted_counts(_count_field(payments, "status", "Unknown"), 8),
    }
    base["payments"] = [
        {
            "payment_id": _s(p.get("payment_id"), "—"),
            "gateway_order_id": _s(p.get("gateway_order_id"), "—"),
            "order_number": _s((o_map.get(str(p.get("order_id"))) or {}).get("order_number"), f"#{p.get('order_id')}"),
            "gateway": _s(p.get("gateway"), "—"),
            "currency": _s(p.get("currency"), "INR"),
            "amount": round(_f(p.get("amount")), 2),
            "status": _s(p.get("status"), "—"),
            "date": _day(p.get("created_at")),
        }
        for p in sorted(payments, key=lambda x: _s(x.get("created_at")), reverse=True)
    ]
    return base


# ---------------------------------------------------------------------------
# 16. Cart & Wishlist Intent
# ---------------------------------------------------------------------------

def get_intent() -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["cart_cart", "cart_cartitem", "wishlist_wishlist", "wishlist_wishlistitem"])
    if not base["connected"]:
        return base

    carts = _fetch_table(eng, schema, "cart_cart", _COLS_CART)
    cart_items = _fetch_table(eng, schema, "cart_cartitem", _COLS_CARTITEM)
    wishlists = _fetch_table(eng, schema, "wishlist_wishlist", _COLS_WISHLIST)
    wishlist_items = _fetch_table(eng, schema, "wishlist_wishlistitem", _COLS_WISHLIST_ITEM)
    featured = _fetch_table(eng, schema, "daily_featured_selection", _COLS_FEATURED)
    products = _fetch_table(eng, schema, "product", _COLS_PRODUCT)
    p_map, _ = _build_product_lookup(products, [])

    cart_val = sum(_f(ci.get("price")) * _i(ci.get("quantity")) for ci in cart_items)
    cart_agg: dict[str, dict[str, Any]] = defaultdict(lambda: {"product": "", "sku": "—", "qty": 0, "value": 0.0, "users": set(), "sizes": set()})
    for ci in cart_items:
        pid = str(ci.get("product_id"))
        p = p_map.get(pid)
        rec = cart_agg[pid]
        rec["product"] = _s(ci.get("product_name")) or _s((p or {}).get("product_name"), f"Product #{pid}")
        rec["sku"] = _s((p or {}).get("sku"), "—")
        rec["qty"] += _i(ci.get("quantity"))
        rec["value"] += _f(ci.get("price")) * _i(ci.get("quantity"))
        if ci.get("user_id") is not None:
            rec["users"].add(str(ci.get("user_id")))
        if _s(ci.get("size")):
            rec["sizes"].add(_s(ci.get("size")))

    wish_cnt: dict[str, int] = defaultdict(int)
    for w in wishlists:
        wish_cnt[str(w.get("product_id"))] += 1
    for wi in wishlist_items:
        wish_cnt[str(wi.get("product_id"))] += 1

    size_demand: dict[str, int] = defaultdict(int)
    for ci in cart_items:
        size_demand[_s(ci.get("size"), "Unspecified")] += _i(ci.get("quantity"))

    base["kpis"] = {
        "active_carts": len(carts),
        "cart_units": sum(_i(ci.get("quantity")) for ci in cart_items),
        "abandoned_cart_value": round(cart_val, 2),
        "avg_cart_value": round((cart_val / len(carts)) if carts else 0.0, 2),
        "wishlist_saves": len(wishlists) + len(wishlist_items),
        "unique_wishlisted_skus": len(wish_cnt),
        "daily_featured_count": len(featured),
    }
    base["charts"] = {
        "top_cart_value": [
            {"label": v["product"], "value": round(v["value"], 2)}
            for _, v in sorted(cart_agg.items(), key=lambda kv: kv[1]["value"], reverse=True)[:10]
        ],
        "top_wishlisted": [
            {"label": _s((p_map.get(pid) or {}).get("product_name"), f"Product #{pid}"), "value": cnt}
            for pid, cnt in sorted(wish_cnt.items(), key=lambda kv: kv[1], reverse=True)[:10]
        ],
        "cart_size_demand": _sorted_counts(size_demand, 10),
    }
    base["cart_items"] = [
        {"sku": v["sku"], "product": v["product"], "units": v["qty"], "shoppers": len(v["users"]), "sizes": ", ".join(sorted(v["sizes"])) or "—", "cart_value": round(v["value"], 2)}
        for _, v in sorted(cart_agg.items(), key=lambda kv: kv[1]["value"], reverse=True)
    ]
    base["wishlist_items"] = [
        {"sku": _s((p_map.get(pid) or {}).get("sku"), "—"), "product": _s((p_map.get(pid) or {}).get("product_name"), f"Product #{pid}"), "category": _s((p_map.get(pid) or {}).get("category"), "—"), "price": round(_f((p_map.get(pid) or {}).get("selling_price")), 2), "saves": cnt}
        for pid, cnt in sorted(wish_cnt.items(), key=lambda kv: kv[1], reverse=True)
    ]
    base["featured"] = [
        {"date": _day(f.get("selection_date")), "category": _s(f.get("category"), "—"), "slot": _i(f.get("slot_index")), "sku": _s((p_map.get(str(f.get("product_id"))) or {}).get("sku"), "—"), "product": _s((p_map.get(str(f.get("product_id"))) or {}).get("product_name"), f"Product #{f.get('product_id')}")}
        for f in sorted(featured, key=lambda x: _s(x.get("selection_date")), reverse=True)[:100]
    ]
    return base


# ---------------------------------------------------------------------------
# 17. Media, Email & Notification Ops
# ---------------------------------------------------------------------------

def get_ops() -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["products_mediajob", "designers_designeremail", "designers_designeremailnotification"])
    if not base["connected"]:
        return base

    media_jobs = _fetch_table(eng, schema, "products_mediajob", _COLS_MEDIA_JOB)
    media_assets = _fetch_table(eng, schema, "products_mediaasset", _COLS_MEDIA_ASSET)
    emails = _fetch_table(eng, schema, "designers_designeremail", _COLS_DESIGNER_EMAIL)
    notifs = _fetch_table(eng, schema, "designers_designeremailnotification", _COLS_DESIGNER_EMAIL_NOTIF)
    notif_reads = _fetch_table(eng, schema, "accounts_notificationread", ["id", "notification_id", "read_at", "user_id"])
    products = _fetch_table(eng, schema, "product", _COLS_PRODUCT)
    designers = _fetch_table(eng, schema, "designer", _COLS_DESIGNER)
    p_map, d_map = _build_product_lookup(products, designers)

    asset_by_job: dict[str, int] = defaultdict(int)
    for a in media_assets:
        asset_by_job[str(a.get("job_id"))] += 1

    emails_failed = sum(1 for e in emails if _s(e.get("status")).lower() in {"failed", "error"})
    notifs_failed = sum(1 for e in notifs if _s(e.get("status")).lower() in {"failed", "error"})
    base["kpis"] = {
        "media_jobs_total": len(media_jobs),
        "media_assets_total": len(media_assets),
        "emails_total": len(emails),
        "emails_failed": emails_failed,
        "event_notifs_total": len(notifs),
        "event_notifs_failed": notifs_failed,
        "notifications_read": len(notif_reads),
    }
    base["charts"] = {
        "media_job_status": _sorted_counts(_count_field(media_jobs, "status", "Unknown"), 8),
        "email_status": _sorted_counts(_count_field(emails, "status", "Unknown"), 8),
        "email_channel": _sorted_counts(_count_field(emails, "channel", "Unspecified"), 8),
        "notif_status": _sorted_counts(_count_field(notifs, "status", "Unknown"), 8),
    }
    base["media_jobs"] = [
        {
            "id": mj.get("id"),
            "product": _s((p_map.get(str(mj.get("product_id"))) or {}).get("product_name"), f"Product #{mj.get('product_id')}"),
            "sku": _s((p_map.get(str(mj.get("product_id"))) or {}).get("sku"), "—"),
            "status": _s(mj.get("status"), "—"),
            "assets": asset_by_job.get(str(mj.get("id")), 0),
            "sent_at": _day(mj.get("sent_at")),
            "updated_at": _day(mj.get("updated_at")),
        }
        for mj in sorted(media_jobs, key=lambda x: _s(x.get("updated_at") or x.get("sent_at")), reverse=True)[:150]
    ]
    base["emails"] = [
        {
            "id": e.get("id"),
            "designer": _designer_label(d_map.get(str(e.get("designer_id")))),
            "kind": _s(e.get("kind"), "—"),
            "channel": _s(e.get("channel"), "—"),
            "status": _s(e.get("status"), "—"),
            "attempts": _i(e.get("attempts")),
            "last_error": _s(e.get("last_error"), "—"),
            "sent_at": _day(e.get("sent_at") or e.get("created_at")),
        }
        for e in sorted(emails, key=lambda x: _s(x.get("created_at")), reverse=True)[:150]
    ]
    base["notifications"] = [
        {
            "id": n.get("id"),
            "designer": _designer_label(d_map.get(str(n.get("designer_id")))),
            "event": _s(n.get("event"), "—"),
            "status": _s(n.get("status"), "—"),
            "attempts": _i(n.get("attempts")),
            "last_error": _s(n.get("last_error"), "—"),
            "sent_at": _day(n.get("sent_at") or n.get("created_at")),
        }
        for n in sorted(notifs, key=lambda x: _s(x.get("created_at")), reverse=True)[:150]
    ]
    return base


# ---------------------------------------------------------------------------
# 18. Fashion Staff & Employees
# ---------------------------------------------------------------------------

def get_employees() -> dict[str, Any]:
    eng = get_fashion_engine()
    schema = _inspect_schema(eng)
    base = _base_payload(eng, schema, ["accounts_employee"])
    if not base["connected"]:
        return base

    emps = _fetch_table(eng, schema, "accounts_employee", _COLS_EMPLOYEE)
    active = sum(1 for e in emps if _b(e.get("is_active")))
    base["kpis"] = {
        "total_employees": len(emps),
        "active_employees": active,
        "inactive_employees": len(emps) - active,
        "designations": len({_s(e.get("designation")) for e in emps if _s(e.get("designation"))}),
        "cities": len({_s(e.get("city")) for e in emps if _s(e.get("city"))}),
    }
    base["charts"] = {
        "by_designation": _sorted_counts(_count_field(emps, "designation", "Unassigned"), 10),
        "by_city": _sorted_counts(_count_field(emps, "city", "Unknown"), 10),
        "by_gender": _sorted_counts(_count_field(emps, "gender", "Unspecified"), 6),
    }
    base["employees"] = [
        {
            "employee_id": _s(e.get("employee_id"), f"EMP-{e.get('id')}"),
            "designation": _s(e.get("designation"), "—"),
            "gender": _s(e.get("gender"), "—"),
            "city": _s(e.get("city"), "—"),
            "state": _s(e.get("state"), "—"),
            "joining_date": _day(e.get("joining_date")),
            "status": "Active" if _b(e.get("is_active")) else "Inactive",
        }
        for e in sorted(emps, key=lambda x: _s(x.get("joining_date")), reverse=True)
    ]
    return base

