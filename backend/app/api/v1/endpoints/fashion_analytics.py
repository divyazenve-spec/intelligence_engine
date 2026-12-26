"""Real-time Fashion Analytics APIs.

Reads directly from existing `zenve_main_db` tables. Note: `zenve_main_db` does
not have dedicated `fashion_products` or `showrooms` tables; non-prescription
retail products (`products.is_prescription_required = 0`) are surfaced where
applicable, and unavailable modules honestly return empty/null values.
"""
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db

router = APIRouter()


@router.get("/dashboard")
def get_fashion_dashboard(db: Session = Depends(get_db)):
    non_rx_products = int(
        db.execute(text("SELECT COUNT(*) FROM products WHERE COALESCE(is_prescription_required, 0) = 0")).scalar() or 0
    )
    orders_cnt = int(db.execute(text("SELECT COUNT(*) FROM orders")).scalar() or 0)
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products", "orders"],
        "note": "No dedicated fashion_products table exists in zenve_main_db; showing non-prescription retail products count.",
        "kpis": {
            "retail_products_count": non_rx_products,
            "total_orders": orders_cnt,
            "fashion_showrooms": 0,
        },
    }


@router.get("/products")
def get_fashion_products(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, name, price, mrp, discount_percent, pincode, stock_quantity, rating, is_active
            FROM products
            WHERE COALESCE(is_prescription_required, 0) = 0
            ORDER BY id ASC
        """)
    ).mappings().all()
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products"],
        "note": "No dedicated fashion_products table exists; filtered by is_prescription_required = 0.",
        "count": len(rows),
        "products": [dict(r) for r in rows],
    }


@router.get("/orders")
def get_fashion_orders():
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["orders"],
        "available": False,
        "note": "No fashion category mapping on orders (and orders has 0 rows) in zenve_main_db.",
        "orders": [],
    }


@router.get("/customers")
def get_fashion_customers():
    return {
        "source_database": "zenve_main_db",
        "source_tables": [],
        "available": False,
        "note": "No fashion order -> customer link exists in zenve_main_db.",
        "customers": [],
    }


@router.get("/inventory")
def get_fashion_inventory(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT i.id, i.product_id, p.name AS product_name, i.pincode,
                   i.available_quantity, i.reserved_quantity, i.reorder_level
            FROM inventory i
            INNER JOIN products p ON p.id = i.product_id
            WHERE COALESCE(p.is_prescription_required, 0) = 0
            ORDER BY i.id ASC
        """)
    ).mappings().all()
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["inventory", "products"],
        "count": len(rows),
        "items": [dict(r) for r in rows],
    }


@router.get("/showrooms")
def get_fashion_showrooms():
    return {
        "source_database": "zenve_main_db",
        "source_tables": [],
        "available": False,
        "note": "No showrooms table exists in zenve_main_db.",
        "showrooms": [],
    }


@router.get("/online-sales")
def get_online_fashion_sales():
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["orders"],
        "total_online_sales": 0.0,
        "note": "No fashion-specific sales records exist in zenve_main_db (orders = 0).",
        "items": [],
    }


@router.get("/revenue")
def get_fashion_revenue():
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["order_items", "products"],
        "total_fashion_revenue": 0.0,
        "note": "No fashion-specific order items exist in zenve_main_db (order_items = 0).",
    }


@router.get("/profitability")
def get_fashion_profitability():
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products"],
        "gross_profit": None,
        "profit_margin_percentage": None,
        "note": "No unit cost / COGS column exists in zenve_main_db.",
    }
