"""Real-time Vendor & Procurement Analytics APIs.

All 10 modules read directly from the existing `zenve_main_db` tables using
parameterized SQL aggregations. No dummy data, no duplicate tables, and no
mutations to production records.
"""
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db

router = APIRouter()


# ---------------------------------------------------------------------------
# 1. Vendor Dashboard
# ---------------------------------------------------------------------------
@router.get("/dashboard")
def get_vendor_dashboard(db: Session = Depends(get_db)):
    vendors_cnt = int(db.execute(text("SELECT COUNT(*) FROM vendors")).scalar() or 0)
    sellers_cnt = int(db.execute(text("SELECT COUNT(*) FROM seller_stores")).scalar() or 0)
    vp_cnt = int(db.execute(text("SELECT COUNT(*) FROM vendor_products")).scalar() or 0)
    warehouses_cnt = int(db.execute(text("SELECT COUNT(*) FROM warehouses")).scalar() or 0)
    payouts_total = float(
        db.execute(
            text("SELECT COALESCE(SUM(amount), 0) FROM payouts WHERE LOWER(COALESCE(payee_type,'')) IN ('vendor','seller','supplier')")
        ).scalar()
        or 0
    )

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["vendors", "seller_stores", "vendor_products", "warehouses", "payouts"],
        "kpis": {
            "total_vendors": vendors_cnt,
            "total_seller_stores": sellers_cnt,
            "vendor_products_count": vp_cnt,
            "warehouses_count": warehouses_cnt,
            "total_vendor_payouts": round(payouts_total, 2),
        },
    }


# ---------------------------------------------------------------------------
# 2. All Vendors
# ---------------------------------------------------------------------------
@router.get("/all-vendors")
def get_all_vendors(db: Session = Depends(get_db)):
    vendors = db.execute(
        text("SELECT id, user_id, plan_id, started_on, expires_on, status FROM vendors ORDER BY id ASC")
    ).mappings().all()
    sellers = db.execute(
        text("""
            SELECT id, business_name, seller_type, phone, commission_rate,
                   verification_status, rating, is_active
            FROM seller_stores
            ORDER BY id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["vendors", "seller_stores"],
        "vendors": [
            {
                "id": int(v["id"]),
                "user_id": int(v["user_id"]) if v["user_id"] is not None else None,
                "plan_id": int(v["plan_id"]) if v["plan_id"] is not None else None,
                "started_on": str(v["started_on"]) if v["started_on"] else None,
                "expires_on": str(v["expires_on"]) if v["expires_on"] else None,
                "status": v["status"],
            }
            for v in vendors
        ],
        "seller_stores": [dict(s) for s in sellers],
    }


# ---------------------------------------------------------------------------
# 3. Vendor Performance
# ---------------------------------------------------------------------------
@router.get("/performance")
def get_vendor_performance(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                v.id AS vendor_id, v.status,
                COUNT(vp.id) AS product_count,
                COALESCE(SUM(vp.inventory_quantity), 0) AS total_inventory_units,
                COALESCE(AVG(vp.selling_price), 0) AS avg_selling_price
            FROM vendors v
            LEFT JOIN vendor_products vp ON vp.vendor_id = v.id
            GROUP BY v.id, v.status
            ORDER BY total_inventory_units DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["vendors", "vendor_products"],
        "vendors": [
            {
                "vendor_id": int(r["vendor_id"]),
                "status": r["status"],
                "product_count": int(r["product_count"]),
                "total_inventory_units": int(r["total_inventory_units"]),
                "avg_selling_price": round(float(r["avg_selling_price"]), 2),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 4. Vendor Payments
# ---------------------------------------------------------------------------
@router.get("/payments")
def get_vendor_payments(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, payee_type, payee_id, amount, commission_amount, status
            FROM payouts
            WHERE LOWER(COALESCE(payee_type, '')) IN ('vendor', 'seller', 'supplier')
            ORDER BY id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["payouts"],
        "count": len(rows),
        "total_amount": round(sum(float(r["amount"] or 0) for r in rows), 2),
        "payments": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 5. Purchase Orders
# ---------------------------------------------------------------------------
@router.get("/purchase-orders")
def get_purchase_orders():
    return {
        "source_database": "zenve_main_db",
        "source_tables": [],
        "available": False,
        "note": "No `purchase_orders` table exists in zenve_main_db yet. Returning empty list instead of fabricated data.",
        "purchase_orders": [],
    }


# ---------------------------------------------------------------------------
# 6. Procurement
# ---------------------------------------------------------------------------
@router.get("/procurement")
def get_procurement_overview(db: Session = Depends(get_db)):
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["vendors", "seller_stores", "vendor_products", "warehouses"],
        "vendors_count": int(db.execute(text("SELECT COUNT(*) FROM vendors")).scalar() or 0),
        "seller_stores_count": int(db.execute(text("SELECT COUNT(*) FROM seller_stores")).scalar() or 0),
        "vendor_products_count": int(db.execute(text("SELECT COUNT(*) FROM vendor_products")).scalar() or 0),
        "warehouses_count": int(db.execute(text("SELECT COUNT(*) FROM warehouses")).scalar() or 0),
        "note": "No `purchase_orders` or `procurement_requests` table exists in zenve_main_db.",
    }


# ---------------------------------------------------------------------------
# 7. Purchase History
# ---------------------------------------------------------------------------
@router.get("/purchase-history")
def get_purchase_history():
    return {
        "source_database": "zenve_main_db",
        "source_tables": [],
        "available": False,
        "note": "No supplier purchase history table exists in zenve_main_db yet. Returning empty list honestly.",
        "history": [],
    }


# ---------------------------------------------------------------------------
# 8. Supplier Pricing
# ---------------------------------------------------------------------------
@router.get("/supplier-pricing")
def get_supplier_pricing(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, vendor_id, product_name, selling_price, inventory_quantity, expiry_date
            FROM vendor_products
            ORDER BY selling_price DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["vendor_products"],
        "count": len(rows),
        "items": [
            {
                "id": int(r["id"]),
                "vendor_id": int(r["vendor_id"]) if r["vendor_id"] is not None else None,
                "product_name": r["product_name"],
                "selling_price": round(float(r["selling_price"] or 0), 2),
                "inventory_quantity": int(r["inventory_quantity"] or 0),
                "expiry_date": str(r["expiry_date"]) if r["expiry_date"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 9. Supplier Performance
# ---------------------------------------------------------------------------
@router.get("/supplier-performance")
def get_supplier_performance(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, business_name, seller_type, commission_rate, verification_status, rating, is_active
            FROM seller_stores
            ORDER BY rating DESC, id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["seller_stores"],
        "count": len(rows),
        "suppliers": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 10. Procurement Savings
# ---------------------------------------------------------------------------
@router.get("/procurement-savings")
def get_procurement_savings():
    return {
        "source_database": "zenve_main_db",
        "source_tables": [],
        "total_savings": None,
        "savings_percentage": None,
        "note": "No baseline/cost price or purchase order table exists in zenve_main_db, so procurement savings cannot be calculated without fabricated data.",
    }
