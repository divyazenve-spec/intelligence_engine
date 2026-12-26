"""Real-time Pharmacy Analytics APIs.

All 10 modules read directly from the existing `zenve_main_db` tables using
parameterized SQL aggregations. No dummy data, no duplicate tables, and no
mutations to production records.
"""
from datetime import date, timedelta

from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db

router = APIRouter()


# ---------------------------------------------------------------------------
# 1. Pharmacy Dashboard
# ---------------------------------------------------------------------------
@router.get("/dashboard")
def get_pharmacy_dashboard(db: Session = Depends(get_db)):
    rx_products = int(
        db.execute(text("SELECT COUNT(*) FROM products WHERE is_prescription_required = 1")).scalar() or 0
    )
    prescriptions_count = int(db.execute(text("SELECT COUNT(*) FROM prescriptions")).scalar() or 0)
    vendor_products_count = int(db.execute(text("SELECT COUNT(*) FROM vendor_products")).scalar() or 0)
    orders_count = int(db.execute(text("SELECT COUNT(*) FROM orders")).scalar() or 0)
    rx_inventory_units = int(
        db.execute(
            text("""
                SELECT COALESCE(SUM(i.available_quantity), 0)
                FROM inventory i
                INNER JOIN products p ON p.id = i.product_id
                WHERE p.is_prescription_required = 1
            """)
        ).scalar()
        or 0
    )

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products", "prescriptions", "vendor_products", "inventory", "orders"],
        "kpis": {
            "prescription_medicines": rx_products,
            "total_prescriptions": prescriptions_count,
            "vendor_products_count": vendor_products_count,
            "total_orders": orders_count,
            "rx_inventory_units": rx_inventory_units,
        },
    }


# ---------------------------------------------------------------------------
# 2. Pharmacy Sales
# ---------------------------------------------------------------------------
@router.get("/sales")
def get_pharmacy_sales(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                oi.product_name,
                COALESCE(SUM(oi.quantity), 0) AS units_sold,
                COALESCE(SUM(oi.total_price), 0) AS revenue
            FROM order_items oi
            INNER JOIN products p ON p.name = oi.product_name
            WHERE p.is_prescription_required = 1
            GROUP BY oi.product_name
            ORDER BY revenue DESC
        """)
    ).mappings().all()

    total = sum(float(r["revenue"] or 0) for r in rows)
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["order_items", "products"],
        "total_pharmacy_sales": round(total, 2),
        "items": [
            {
                "product_name": r["product_name"],
                "units_sold": int(r["units_sold"]),
                "revenue": round(float(r["revenue"]), 2),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 3. Medicines (prescription-required products)
# ---------------------------------------------------------------------------
@router.get("/medicines")
def get_medicines(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, name, price, mrp, discount_percent, pincode, stock_quantity, rating, is_active
            FROM products
            WHERE is_prescription_required = 1
            ORDER BY id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products"],
        "note": "Filtered by products.is_prescription_required = 1.",
        "count": len(rows),
        "medicines": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 4. Prescriptions
# ---------------------------------------------------------------------------
@router.get("/prescriptions")
def get_prescriptions(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    rows = db.execute(
        text("""
            SELECT id, doctor_id, pet_id, doc_name, pet_name, owner_name, valid_until, created_at
            FROM prescriptions
            ORDER BY created_at DESC, id DESC
            LIMIT :limit OFFSET :offset
        """),
        {"limit": limit, "offset": offset},
    ).mappings().all()

    total = int(db.execute(text("SELECT COUNT(*) FROM prescriptions")).scalar() or 0)
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["prescriptions"],
        "total": total,
        "prescriptions": [
            {
                "id": int(r["id"]),
                "doctor_id": int(r["doctor_id"]) if r["doctor_id"] is not None else None,
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "doc_name": r["doc_name"],
                "pet_name": r["pet_name"],
                "owner_name": r["owner_name"],
                "valid_until": str(r["valid_until"]) if r["valid_until"] else None,
                "created_at": str(r["created_at"]) if r["created_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 5. Pharmacy Orders
# ---------------------------------------------------------------------------
@router.get("/orders")
def get_pharmacy_orders(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT DISTINCT
                o.id, o.order_number, o.total_amount, o.status, o.payment_status, o.placed_at
            FROM orders o
            INNER JOIN order_items oi ON oi.order_id = o.id
            INNER JOIN products p ON p.name = oi.product_name
            WHERE p.is_prescription_required = 1
            ORDER BY o.placed_at DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["orders", "order_items", "products"],
        "count": len(rows),
        "orders": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 6. Batch Management
# ---------------------------------------------------------------------------
@router.get("/batch-management")
def get_batch_management():
    return {
        "source_database": "zenve_main_db",
        "source_tables": [],
        "available": False,
        "note": "No dedicated pharmacy batch table exists in zenve_main_db yet. Returning empty list instead of fabricated data.",
        "batches": [],
    }


# ---------------------------------------------------------------------------
# 7. Expiry Tracking
# ---------------------------------------------------------------------------
@router.get("/expiry-tracking")
def get_expiry_tracking(
    days_ahead: int = Query(90, ge=1, le=3650),
    db: Session = Depends(get_db),
):
    cutoff = (date.today() + timedelta(days=days_ahead)).isoformat()
    today = date.today().isoformat()

    rows = db.execute(
        text("""
            SELECT id, vendor_id, product_name, selling_price, inventory_quantity, expiry_date
            FROM vendor_products
            WHERE expiry_date IS NOT NULL AND expiry_date <= :cutoff
            ORDER BY expiry_date ASC
        """),
        {"cutoff": cutoff},
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["vendor_products"],
        "as_of_date": today,
        "days_ahead": days_ahead,
        "count": len(rows),
        "items": [
            {
                "id": int(r["id"]),
                "vendor_id": int(r["vendor_id"]) if r["vendor_id"] is not None else None,
                "product_name": r["product_name"],
                "selling_price": float(r["selling_price"] or 0),
                "inventory_quantity": int(r["inventory_quantity"] or 0),
                "expiry_date": str(r["expiry_date"]) if r["expiry_date"] else None,
                "is_expired": str(r["expiry_date"]) < today if r["expiry_date"] else False,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 8. Pharmacy Inventory
# ---------------------------------------------------------------------------
@router.get("/inventory")
def get_pharmacy_inventory(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                i.id, i.product_id, p.name AS product_name,
                i.pincode, i.inventory_source,
                i.available_quantity, i.reserved_quantity, i.reorder_level
            FROM inventory i
            INNER JOIN products p ON p.id = i.product_id
            WHERE p.is_prescription_required = 1
            ORDER BY i.id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["inventory", "products"],
        "count": len(rows),
        "items": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 9. Pharmacy Revenue
# ---------------------------------------------------------------------------
@router.get("/revenue")
def get_pharmacy_revenue(db: Session = Depends(get_db)):
    rev = db.execute(
        text("""
            SELECT COALESCE(SUM(oi.total_price), 0)
            FROM order_items oi
            INNER JOIN products p ON p.name = oi.product_name
            WHERE p.is_prescription_required = 1
        """)
    ).scalar() or 0

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["order_items", "products"],
        "total_pharmacy_revenue": round(float(rev), 2),
    }


# ---------------------------------------------------------------------------
# 10. Pharmacy Profitability
# ---------------------------------------------------------------------------
@router.get("/profitability")
def get_pharmacy_profitability():
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products", "order_items"],
        "gross_profit": None,
        "profit_margin_percentage": None,
        "note": "No unit cost / COGS column exists on products or order_items in zenve_main_db, so profitability cannot be calculated without fabricated cost data.",
    }
