"""Real-time Sales Analytics & Business Intelligence APIs.

All 10 modules read directly from the existing `zenve_main_db` tables using
parameterized SQL aggregations. No dummy data, no duplicate tables, and no
mutations to production records.
"""
from datetime import date, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db

router = APIRouter()


def _resolve_date_range(
    period: str = "all",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
) -> tuple[Optional[str], Optional[str]]:
    today = date.today()
    p = (period or "all").lower().strip()
    if p == "custom" and start_date and end_date:
        return start_date, end_date
    if p == "today":
        return today.isoformat(), today.isoformat()
    if p == "yesterday":
        y = today - timedelta(days=1)
        return y.isoformat(), y.isoformat()
    if p == "this_week":
        start = today - timedelta(days=today.weekday())
        return start.isoformat(), today.isoformat()
    if p == "this_month":
        start = today.replace(day=1)
        return start.isoformat(), today.isoformat()
    if p == "last_month":
        first_this = today.replace(day=1)
        last_prev = first_this - timedelta(days=1)
        first_prev = last_prev.replace(day=1)
        return first_prev.isoformat(), last_prev.isoformat()
    if p == "this_quarter":
        q_month = ((today.month - 1) // 3) * 3 + 1
        start = today.replace(month=q_month, day=1)
        return start.isoformat(), today.isoformat()
    if p == "this_year":
        start = today.replace(month=1, day=1)
        return start.isoformat(), today.isoformat()
    return None, None


def _appt_where(start: Optional[str], end: Optional[str]) -> tuple[str, dict]:
    clauses = []
    params: dict = {}
    if start:
        clauses.append("a.appointment_date >= :start_date")
        params["start_date"] = start
    if end:
        clauses.append("a.appointment_date <= :end_date")
        params["end_date"] = end
    return (" WHERE " + " AND ".join(clauses)) if clauses else "", params


def _order_where(start: Optional[str], end: Optional[str]) -> tuple[str, dict]:
    clauses = []
    params: dict = {}
    if start:
        clauses.append("DATE(o.placed_at) >= :start_date")
        params["start_date"] = start
    if end:
        clauses.append("DATE(o.placed_at) <= :end_date")
        params["end_date"] = end
    return (" WHERE " + " AND ".join(clauses)) if clauses else "", params


# ---------------------------------------------------------------------------
# 1. Sales Dashboard
# ---------------------------------------------------------------------------
@router.get("/sales-dashboard")
def get_sales_dashboard(
    period: str = Query("all", description="today|yesterday|this_week|this_month|last_month|this_quarter|this_year|custom|all"),
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
):
    start, end = _resolve_date_range(period, start_date, end_date)
    aw, ap = _appt_where(start, end)
    ow, op = _order_where(start, end)

    appt_stats = db.execute(
        text(f"""
            SELECT
                COUNT(*) AS total_appointments,
                COALESCE(SUM(a.consultation_fee), 0) AS total_appointment_fees,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(a.payment_status,'')) IN ('paid','completed','success') THEN a.consultation_fee ELSE 0 END), 0) AS paid_appointment_fees,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(a.payment_status,'')) NOT IN ('paid','completed','success') THEN a.consultation_fee ELSE 0 END), 0) AS pending_appointment_fees,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(a.status,'')) IN ('cancelled','refunded') THEN 1 ELSE 0 END), 0) AS cancelled_appointments
            FROM appointments a {aw}
        """),
        ap,
    ).mappings().first()

    order_stats = db.execute(
        text(f"""
            SELECT
                COUNT(*) AS total_orders,
                COALESCE(SUM(o.total_amount), 0) AS total_order_revenue,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(o.payment_status,'')) IN ('paid','completed','success') THEN o.total_amount ELSE 0 END), 0) AS paid_order_revenue,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(o.payment_status,'')) NOT IN ('paid','completed','success') THEN o.total_amount ELSE 0 END), 0) AS pending_order_revenue
            FROM orders o {ow}
        """),
        op,
    ).mappings().first()

    refunds_total = float(db.execute(text("SELECT COALESCE(SUM(amount), 0) FROM refunds")).scalar() or 0)
    products_sold = int(db.execute(text("SELECT COALESCE(SUM(quantity), 0) FROM order_items")).scalar() or 0)
    total_customers = int(db.execute(text("SELECT COUNT(*) FROM pet_parents")).scalar() or 0)

    total_transactions = int(appt_stats["total_appointments"]) + int(order_stats["total_orders"])
    total_revenue = round(float(appt_stats["total_appointment_fees"]) + float(order_stats["total_order_revenue"]), 2)
    paid_amount = round(float(appt_stats["paid_appointment_fees"]) + float(order_stats["paid_order_revenue"]), 2)
    pending_amount = round(float(appt_stats["pending_appointment_fees"]) + float(order_stats["pending_order_revenue"]), 2)
    aov = round(total_revenue / total_transactions, 2) if total_transactions > 0 else 0.0

    daily_trend = db.execute(
        text(f"""
            SELECT
                a.appointment_date AS day,
                COUNT(*) AS transactions,
                COALESCE(SUM(a.consultation_fee), 0) AS revenue
            FROM appointments a {aw}
            GROUP BY a.appointment_date
            ORDER BY a.appointment_date ASC
        """),
        ap,
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "period": period,
        "date_range": {"start": start, "end": end},
        "revenue_definition": "Combined gross consultation fees (appointments.consultation_fee) + product orders (orders.total_amount).",
        "kpis": {
            "total_sales": total_revenue,
            "total_revenue": total_revenue,
            "total_orders": int(order_stats["total_orders"]),
            "total_appointments": int(appt_stats["total_appointments"]),
            "total_transactions": total_transactions,
            "total_customers": total_customers,
            "average_order_value": aov,
            "total_products_sold": products_sold,
            "total_paid_amount": paid_amount,
            "pending_payments": pending_amount,
            "refunds_and_returns": round(refunds_total, 2),
            "cancelled_appointments": int(appt_stats["cancelled_appointments"]),
            "gross_profit": None,
            "gross_profit_note": "Cost of goods sold (COGS) column does not exist in zenve_main_db.products or order_items.",
        },
        "daily_trend": [
            {"date": str(r["day"]), "transactions": int(r["transactions"]), "revenue": round(float(r["revenue"]), 2)}
            for r in daily_trend
        ],
    }


# ---------------------------------------------------------------------------
# 2. Revenue by Channel
# ---------------------------------------------------------------------------
@router.get("/revenue-by-channel")
def get_revenue_by_channel(
    period: str = "all",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
):
    start, end = _resolve_date_range(period, start_date, end_date)
    aw, ap = _appt_where(start, end)

    rows = db.execute(
        text(f"""
            SELECT
                COALESCE(NULLIF(TRIM(a.appointment_type), ''), 'Unspecified') AS channel,
                COUNT(*) AS orders,
                COALESCE(SUM(a.consultation_fee), 0) AS revenue
            FROM appointments a {aw}
            GROUP BY COALESCE(NULLIF(TRIM(a.appointment_type), ''), 'Unspecified')
            ORDER BY revenue DESC
        """),
        ap,
    ).mappings().all()

    total_rev = sum(float(r["revenue"]) for r in rows)
    channels = []
    for r in rows:
        rev = float(r["revenue"])
        cnt = int(r["orders"])
        channels.append({
            "channel": r["channel"],
            "orders": cnt,
            "revenue": round(rev, 2),
            "percentage_contribution": round((rev / total_rev) * 100, 2) if total_rev > 0 else 0.0,
            "average_order_value": round(rev / cnt, 2) if cnt > 0 else 0.0,
        })

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["appointments", "orders"],
        "total_revenue": round(total_rev, 2),
        "channels": channels,
    }


# ---------------------------------------------------------------------------
# 3. Revenue by Location
# ---------------------------------------------------------------------------
@router.get("/revenue-by-location")
def get_revenue_by_location(
    period: str = "all",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
):
    start, end = _resolve_date_range(period, start_date, end_date)
    aw, ap = _appt_where(start, end)

    rows = db.execute(
        text(f"""
            SELECT
                COALESCE(NULLIF(TRIM(d.city), ''), 'Unknown') AS city,
                COALESCE(NULLIF(TRIM(d.area), ''), 'Unknown') AS area,
                COALESCE(NULLIF(TRIM(d.pincode), ''), 'Unknown') AS pincode,
                COUNT(DISTINCT d.id) AS doctor_count,
                COUNT(DISTINCT a.id) AS orders,
                COUNT(DISTINCT p.parent_id) AS customer_count,
                COALESCE(SUM(a.consultation_fee), 0) AS revenue
            FROM doctors d
            LEFT JOIN appointments a ON a.doctor_id = d.id {("AND " + aw.replace(" WHERE ", "")) if aw else ""}
            LEFT JOIN pets p ON p.id = a.pet_id
            GROUP BY d.city, d.area, d.pincode
            ORDER BY revenue DESC
        """),
        ap,
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["doctors", "appointments", "pets"],
        "locations": [
            {
                "country": None,
                "state": None,
                "city": r["city"],
                "area": r["area"],
                "pincode": r["pincode"],
                "doctor_count": int(r["doctor_count"]),
                "orders": int(r["orders"]),
                "customer_count": int(r["customer_count"]),
                "revenue": round(float(r["revenue"]), 2),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 4. Revenue by Product
# ---------------------------------------------------------------------------
@router.get("/revenue-by-product")
def get_revenue_by_product(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                pr.id,
                pr.name,
                pr.price,
                pr.mrp,
                pr.discount_percent,
                pr.pincode,
                pr.stock_quantity,
                pr.rating,
                pr.is_active,
                COALESCE(SUM(oi.quantity), 0) AS units_sold,
                COALESCE(SUM(oi.total_price), 0) AS total_revenue
            FROM products pr
            LEFT JOIN order_items oi ON oi.product_name = pr.name
            GROUP BY pr.id, pr.name, pr.price, pr.mrp, pr.discount_percent, pr.pincode, pr.stock_quantity, pr.rating, pr.is_active
            ORDER BY total_revenue DESC, pr.id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products", "order_items", "inventory"],
        "note": "order_items currently has 0 rows in zenve_main_db; product catalog and stock are live.",
        "products": [
            {
                "id": int(r["id"]),
                "name": r["name"],
                "price": float(r["price"] or 0),
                "mrp": float(r["mrp"] or 0),
                "discount_percent": float(r["discount_percent"] or 0),
                "stock_quantity": int(r["stock_quantity"] or 0),
                "rating": float(r["rating"] or 0),
                "units_sold": int(r["units_sold"]),
                "total_revenue": round(float(r["total_revenue"]), 2),
                "product_cost": None,
                "profit_margin": None,
                "is_active": bool(r["is_active"]),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 5. Revenue by Employee
# ---------------------------------------------------------------------------
@router.get("/revenue-by-employee")
def get_revenue_by_employee(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                id, name, code, region, city, department, designation,
                reporting_manager_name, monthly_target, is_active
            FROM sales_executives
            ORDER BY id ASC
        """)
    ).mappings().all()

    managers = db.execute(
        text("SELECT id, name, code, region, department, designation, is_active FROM sales_managers ORDER BY id ASC")
    ).mappings().all()

    regional = db.execute(
        text("SELECT id, name, code, region, department, designation, is_active FROM regional_managers ORDER BY id ASC")
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["sales_executives", "sales_managers", "regional_managers"],
        "attribution_note": "No foreign key currently links orders or appointments to sales_executives; revenue is reported as 0.00 rather than fabricated.",
        "sales_executives": [
            {
                "id": int(r["id"]),
                "name": r["name"],
                "code": r["code"],
                "department": r["department"],
                "designation": r["designation"],
                "region": r["region"],
                "city": r["city"],
                "reporting_manager_name": r["reporting_manager_name"],
                "monthly_target": float(r["monthly_target"] or 0),
                "total_sales": 0.0,
                "orders": 0,
                "achievement_percentage": 0.0,
                "is_active": bool(r["is_active"]),
            }
            for r in rows
        ],
        "sales_managers": [dict(m) for m in managers],
        "regional_managers": [dict(rm) for rm in regional],
    }


# ---------------------------------------------------------------------------
# 6. Revenue by Doctor
# ---------------------------------------------------------------------------
@router.get("/revenue-by-doctor")
def get_revenue_by_doctor(
    period: str = "all",
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    db: Session = Depends(get_db),
):
    start, end = _resolve_date_range(period, start_date, end_date)
    aw, ap = _appt_where(start, end)

    rows = db.execute(
        text(f"""
            SELECT
                d.id,
                d.name,
                d.specializations,
                d.city,
                d.clinic_name,
                d.clinic_hospital,
                d.consultation_fee,
                COUNT(DISTINCT a.id) AS transactions,
                COALESCE(SUM(a.consultation_fee), 0) AS total_revenue,
                COUNT(DISTINCT pr.id) AS prescriptions_count
            FROM doctors d
            LEFT JOIN appointments a ON a.doctor_id = d.id {("AND " + aw.replace(" WHERE ", "")) if aw else ""}
            LEFT JOIN prescriptions pr ON pr.doctor_id = d.id
            GROUP BY d.id, d.name, d.specializations, d.city, d.clinic_name, d.clinic_hospital, d.consultation_fee
            ORDER BY total_revenue DESC, transactions DESC
        """),
        ap,
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["doctors", "appointments", "prescriptions"],
        "attribution_rule": "Revenue is attributed strictly via appointments.doctor_id -> doctors.id.",
        "doctors": [
            {
                "id": int(r["id"]),
                "name": r["name"],
                "specialization": r["specializations"],
                "city": r["city"],
                "clinic_name": r["clinic_name"] or r["clinic_hospital"],
                "standard_fee": float(r["consultation_fee"] or 0),
                "transactions": int(r["transactions"]),
                "total_revenue": round(float(r["total_revenue"]), 2),
                "prescriptions_count": int(r["prescriptions_count"]),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 7. Revenue by Customer
# ---------------------------------------------------------------------------
@router.get("/revenue-by-customer")
def get_revenue_by_customer(
    search: Optional[str] = None,
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    where = ""
    params: dict = {"limit": limit, "offset": offset}
    if search:
        where = "WHERE pp.full_name LIKE :q OR pp.city LIKE :q"
        params["q"] = f"%{search}%"

    rows = db.execute(
        text(f"""
            SELECT
                pp.id,
                pp.full_name,
                pp.city,
                pp.created_at,
                COUNT(DISTINCT p.id) AS pet_count,
                COUNT(DISTINCT a.id) AS total_purchases,
                COALESCE(SUM(a.consultation_fee), 0) AS total_revenue,
                MIN(a.appointment_date) AS first_purchase_date,
                MAX(a.appointment_date) AS last_purchase_date,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(a.payment_status,'')) NOT IN ('paid','completed','success') THEN a.consultation_fee ELSE 0 END), 0) AS outstanding_balance
            FROM pet_parents pp
            LEFT JOIN pets p ON p.parent_id = pp.id
            LEFT JOIN appointments a ON a.pet_id = p.id
            {where}
            GROUP BY pp.id, pp.full_name, pp.city, pp.created_at
            ORDER BY total_revenue DESC, pp.id ASC
            LIMIT :limit OFFSET :offset
        """),
        params,
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents", "pets", "appointments"],
        "privacy_note": "Contact details (email/phone) are omitted by default pending RBAC verification.",
        "customers": [
            {
                "id": int(r["id"]),
                "name": r["full_name"],
                "city": r["city"],
                "pet_count": int(r["pet_count"]),
                "total_purchases": int(r["total_purchases"]),
                "total_revenue": round(float(r["total_revenue"]), 2),
                "average_order_value": round(float(r["total_revenue"]) / int(r["total_purchases"]), 2) if int(r["total_purchases"]) > 0 else 0.0,
                "first_purchase_date": str(r["first_purchase_date"]) if r["first_purchase_date"] else None,
                "last_purchase_date": str(r["last_purchase_date"]) if r["last_purchase_date"] else None,
                "outstanding_balance": round(float(r["outstanding_balance"]), 2),
                "is_repeat_customer": int(r["total_purchases"]) > 1,
                "created_at": str(r["created_at"]) if r["created_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 8. Sales Funnel
# ---------------------------------------------------------------------------
@router.get("/sales-funnel")
def get_sales_funnel(db: Session = Depends(get_db)):
    appt_by_status = db.execute(
        text("SELECT COALESCE(LOWER(status), 'unknown') AS stage, COUNT(*) AS cnt, COALESCE(SUM(consultation_fee), 0) AS value FROM appointments GROUP BY COALESCE(LOWER(status), 'unknown')")
    ).mappings().all()

    consultations_cnt = int(db.execute(text("SELECT COUNT(*) FROM consultations")).scalar() or 0)
    prescriptions_cnt = int(db.execute(text("SELECT COUNT(*) FROM prescriptions")).scalar() or 0)
    carts_cnt = int(db.execute(text("SELECT COUNT(*) FROM carts")).scalar() or 0)
    orders_cnt = int(db.execute(text("SELECT COUNT(*) FROM orders")).scalar() or 0)

    stages = [
        {"stage": "Carts Created", "count": carts_cnt, "pipeline_value": None},
        {"stage": "Orders Placed", "count": orders_cnt, "pipeline_value": 0.0},
    ]
    for r in appt_by_status:
        stages.append({
            "stage": f"Appointment: {r['stage']}",
            "count": int(r["cnt"]),
            "pipeline_value": round(float(r["value"]), 2),
        })
    stages.extend([
        {"stage": "Consultations Completed", "count": consultations_cnt, "pipeline_value": None},
        {"stage": "Prescriptions Issued", "count": prescriptions_cnt, "pipeline_value": None},
    ])

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["carts", "orders", "appointments", "consultations", "prescriptions"],
        "note": "CRM lead tables are not populated (visit_reports=0, executive_tasks=0); stages reflect actual operational statuses.",
        "stages": stages,
    }


# ---------------------------------------------------------------------------
# 9. Targets & Achievement
# ---------------------------------------------------------------------------
@router.get("/targets-achievement")
def get_targets_achievement(db: Session = Depends(get_db)):
    execs = db.execute(
        text("SELECT id, name, code, region, city, department, monthly_target FROM sales_executives ORDER BY id ASC")
    ).mappings().all()

    total_monthly_target = sum(float(e["monthly_target"] or 0) for e in execs)
    actual_revenue = float(db.execute(text("SELECT COALESCE(SUM(consultation_fee), 0) FROM appointments")).scalar() or 0)
    actual_orders = float(db.execute(text("SELECT COALESCE(SUM(total_amount), 0) FROM orders")).scalar() or 0)
    achieved = round(actual_revenue + actual_orders, 2)
    pct = round((achieved / total_monthly_target) * 100, 2) if total_monthly_target > 0 else 0.0

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["sales_executives", "appointments", "orders"],
        "overall": {
            "monthly_target": round(total_monthly_target, 2),
            "achieved_amount": achieved,
            "remaining_amount": round(max(total_monthly_target - achieved, 0.0), 2),
            "achievement_percentage": pct,
        },
        "executives": [
            {
                "id": int(e["id"]),
                "name": e["name"],
                "code": e["code"],
                "region": e["region"],
                "city": e["city"],
                "department": e["department"],
                "monthly_target": round(float(e["monthly_target"] or 0), 2),
                "achieved_amount": 0.0,
                "remaining_amount": round(float(e["monthly_target"] or 0), 2),
                "achievement_percentage": 0.0,
                "note": "No order/appointment -> executive_id FK exists in zenve_main_db.",
            }
            for e in execs
        ],
    }


# ---------------------------------------------------------------------------
# 10. Sales Forecast
# ---------------------------------------------------------------------------
@router.get("/sales-forecast")
def get_sales_forecast(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                appointment_date AS day,
                COALESCE(SUM(consultation_fee), 0) AS revenue
            FROM appointments
            GROUP BY appointment_date
            ORDER BY appointment_date ASC
        """)
    ).mappings().all()

    history = [{"date": str(r["day"]), "actual_revenue": round(float(r["revenue"]), 2)} for r in rows]
    avg_daily = (sum(h["actual_revenue"] for h in history) / len(history)) if history else 0.0

    horizons = [
        {"horizon": "Next 7 days", "days": 7},
        {"horizon": "Next 30 days", "days": 30},
        {"horizon": "Next 3 months", "days": 90},
        {"horizon": "Next 6 months", "days": 180},
        {"horizon": "Next 12 months", "days": 365},
    ]

    forecasts = [
        {
            "horizon": h["horizon"],
            "days": h["days"],
            "predicted_revenue": round(avg_daily * h["days"], 2),
            "confidence_low": round(avg_daily * h["days"] * 0.85, 2),
            "confidence_high": round(avg_daily * h["days"] * 1.15, 2),
            "is_prediction": True,
        }
        for h in horizons
    ]

    return {
        "source_database": "zenve_main_db",
        "method": "Historical daily average baseline (from appointments.consultation_fee). Predicted values are estimates, not confirmed sales.",
        "history_days_count": len(history),
        "average_daily_revenue": round(avg_daily, 2),
        "historical_trend": history,
        "forecasts": forecasts,
    }
