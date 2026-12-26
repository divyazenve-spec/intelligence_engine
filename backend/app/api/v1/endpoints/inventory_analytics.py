"""Real-time Product & Inventory Analytics APIs.

All 11 modules read directly from the existing `zenve_main_db` tables using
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


# ---------------------------------------------------------------------------
# 1. Product Catalog
# ---------------------------------------------------------------------------
@router.get("/product-catalog")
def get_product_catalog(
    search: Optional[str] = None,
    active_only: bool = False,
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    clauses = []
    params: dict = {"limit": limit, "offset": offset}
    if search:
        clauses.append("name LIKE :q")
        params["q"] = f"%{search}%"
    if active_only:
        clauses.append("is_active = 1")
    where = ("WHERE " + " AND ".join(clauses)) if clauses else ""

    rows = db.execute(
        text(f"""
            SELECT
                id, name, price, mrp, discount_percent, pincode,
                stock_quantity, is_prescription_required, rating, is_active
            FROM products
            {where}
            ORDER BY id ASC
            LIMIT :limit OFFSET :offset
        """),
        params,
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products", "categories", "brands"],
        "products": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 2. SKU Management
# ---------------------------------------------------------------------------
@router.get("/sku-management")
def get_sku_management(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                p.id AS product_id,
                p.name,
                p.price,
                p.mrp,
                p.stock_quantity,
                p.is_active,
                COALESCE(SUM(i.available_quantity), 0) AS warehouse_available,
                COALESCE(SUM(i.reserved_quantity), 0) AS warehouse_reserved
            FROM products p
            LEFT JOIN inventory i ON i.product_id = p.id
            GROUP BY p.id, p.name, p.price, p.mrp, p.stock_quantity, p.is_active
            ORDER BY p.id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products", "inventory"],
        "note": "No dedicated `sku` column exists on `products`; `product_id` is used as the SKU key.",
        "skus": [
            {
                "sku_key": f"PROD-{r['product_id']}",
                "product_id": int(r["product_id"]),
                "name": r["name"],
                "price": float(r["price"] or 0),
                "mrp": float(r["mrp"] or 0),
                "stock_quantity": int(r["stock_quantity"] or 0),
                "warehouse_available": int(r["warehouse_available"]),
                "warehouse_reserved": int(r["warehouse_reserved"]),
                "is_active": bool(r["is_active"]),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 3. Inventory Dashboard
# ---------------------------------------------------------------------------
@router.get("/dashboard")
def get_inventory_dashboard(db: Session = Depends(get_db)):
    prod_count = int(db.execute(text("SELECT COUNT(*) FROM products")).scalar() or 0)
    active_prods = int(db.execute(text("SELECT COUNT(*) FROM products WHERE is_active = 1")).scalar() or 0)
    inv_stats = db.execute(
        text("""
            SELECT
                COUNT(*) AS inventory_records,
                COALESCE(SUM(available_quantity), 0) AS total_available,
                COALESCE(SUM(reserved_quantity), 0) AS total_reserved,
                COALESCE(SUM(CASE WHEN available_quantity <= COALESCE(reorder_level, 0) THEN 1 ELSE 0 END), 0) AS low_stock_count,
                COALESCE(SUM(CASE WHEN available_quantity <= 0 THEN 1 ELSE 0 END), 0) AS out_of_stock_count
            FROM inventory
        """)
    ).mappings().first()
    wh_count = int(db.execute(text("SELECT COUNT(*) FROM warehouses")).scalar() or 0)
    vp_count = int(db.execute(text("SELECT COUNT(*) FROM vendor_products")).scalar() or 0)

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products", "inventory", "warehouses", "vendor_products"],
        "kpis": {
            "total_products": prod_count,
            "active_products": active_prods,
            "inventory_records": int(inv_stats["inventory_records"]),
            "total_available_units": int(inv_stats["total_available"]),
            "total_reserved_units": int(inv_stats["total_reserved"]),
            "low_stock_count": int(inv_stats["low_stock_count"]),
            "out_of_stock_count": int(inv_stats["out_of_stock_count"]),
            "warehouses_count": wh_count,
            "vendor_products_count": vp_count,
        },
    }


# ---------------------------------------------------------------------------
# 4. Stock Management
# ---------------------------------------------------------------------------
@router.get("/stock-management")
def get_stock_management(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                i.id, i.product_id, p.name AS product_name,
                i.seller_id, i.pincode, i.inventory_source,
                i.available_quantity, i.reserved_quantity, i.reorder_level
            FROM inventory i
            LEFT JOIN products p ON p.id = i.product_id
            ORDER BY i.id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["inventory", "products"],
        "items": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 5. Low Stock
# ---------------------------------------------------------------------------
@router.get("/low-stock")
def get_low_stock(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                i.id, i.product_id, p.name AS product_name,
                i.pincode, i.inventory_source,
                i.available_quantity, i.reserved_quantity, i.reorder_level
            FROM inventory i
            LEFT JOIN products p ON p.id = i.product_id
            WHERE i.available_quantity > 0
              AND i.available_quantity <= COALESCE(i.reorder_level, 0)
            ORDER BY i.available_quantity ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["inventory", "products"],
        "count": len(rows),
        "items": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 6. Out of Stock
# ---------------------------------------------------------------------------
@router.get("/out-of-stock")
def get_out_of_stock(db: Session = Depends(get_db)):
    inv_rows = db.execute(
        text("""
            SELECT
                i.id, i.product_id, p.name AS product_name,
                i.pincode, i.inventory_source,
                i.available_quantity, i.reserved_quantity, i.reorder_level
            FROM inventory i
            LEFT JOIN products p ON p.id = i.product_id
            WHERE COALESCE(i.available_quantity, 0) <= 0
            ORDER BY i.id ASC
        """)
    ).mappings().all()

    prod_rows = db.execute(
        text("""
            SELECT id, name, stock_quantity, price, is_active
            FROM products
            WHERE COALESCE(stock_quantity, 0) <= 0
            ORDER BY id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["inventory", "products"],
        "inventory_out_of_stock_count": len(inv_rows),
        "products_out_of_stock_count": len(prod_rows),
        "inventory_items": [dict(r) for r in inv_rows],
        "products": [dict(r) for r in prod_rows],
    }


# ---------------------------------------------------------------------------
# 7. Expiry Management
# ---------------------------------------------------------------------------
@router.get("/expiry-management")
def get_expiry_management(
    days_ahead: int = Query(90, ge=1, le=3650),
    db: Session = Depends(get_db),
):
    cutoff = (date.today() + timedelta(days=days_ahead)).isoformat()
    today = date.today().isoformat()

    rows = db.execute(
        text("""
            SELECT
                id, vendor_id, product_name, selling_price,
                inventory_quantity, expiry_date, created_at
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
# 8. Warehouse Management
# ---------------------------------------------------------------------------
@router.get("/warehouse-management")
def get_warehouse_management(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, name, seller_id, is_zenve_owned, contact_phone, is_active
            FROM warehouses
            ORDER BY id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["warehouses"],
        "count": len(rows),
        "warehouses": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 9. Stock Transfers
# ---------------------------------------------------------------------------
@router.get("/stock-transfers")
def get_stock_transfers():
    return {
        "source_database": "zenve_main_db",
        "source_tables": [],
        "available": False,
        "note": "No `stock_transfers` table exists in zenve_main_db yet. Returning empty list instead of fabricated data.",
        "transfers": [],
    }


# ---------------------------------------------------------------------------
# 10. Inventory Valuation
# ---------------------------------------------------------------------------
@router.get("/inventory-valuation")
def get_inventory_valuation(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                p.id, p.name, p.price, p.mrp,
                COALESCE(SUM(i.available_quantity), p.stock_quantity, 0) AS qty
            FROM products p
            LEFT JOIN inventory i ON i.product_id = p.id
            GROUP BY p.id, p.name, p.price, p.mrp, p.stock_quantity
            ORDER BY p.id ASC
        """)
    ).mappings().all()

    items = []
    total_retail_value = 0.0
    total_mrp_value = 0.0
    for r in rows:
        qty = int(r["qty"] or 0)
        price = float(r["price"] or 0)
        mrp = float(r["mrp"] or 0)
        rv = round(qty * price, 2)
        mv = round(qty * mrp, 2)
        total_retail_value += rv
        total_mrp_value += mv
        items.append({
            "product_id": int(r["id"]),
            "name": r["name"],
            "quantity": qty,
            "unit_price": price,
            "unit_mrp": mrp,
            "retail_value": rv,
            "mrp_value": mv,
            "cost_value": None,
        })

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["products", "inventory"],
        "valuation_note": "Valuation is computed at retail selling price and MRP because no unit cost column exists in zenve_main_db.",
        "total_retail_value": round(total_retail_value, 2),
        "total_mrp_value": round(total_mrp_value, 2),
        "items": items,
    }


# ---------------------------------------------------------------------------
# 11. Inventory Movement
# ---------------------------------------------------------------------------
@router.get("/inventory-movement")
def get_inventory_movement(db: Session = Depends(get_db)):
    sold_rows = db.execute(
        text("""
            SELECT
                product_name,
                COALESCE(SUM(quantity), 0) AS units_sold,
                COALESCE(SUM(total_price), 0) AS revenue
            FROM order_items
            GROUP BY product_name
            ORDER BY units_sold DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["order_items", "inventory"],
        "note": "No dedicated `stock_movements` ledger table exists in zenve_main_db; outbound movement is derived from `order_items`.",
        "outbound_from_orders": [
            {
                "product_name": r["product_name"],
                "units_sold": int(r["units_sold"]),
                "revenue": round(float(r["revenue"]), 2),
            }
            for r in sold_rows
        ],
    }
