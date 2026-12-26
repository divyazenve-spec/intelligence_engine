"""Real-time Orders & Operations Analytics APIs.

All 8 modules read directly from the existing `zenve_main_db` tables using
parameterized SQL aggregations. No dummy data, no duplicate tables, and no
mutations to production records.
"""
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db

router = APIRouter()


# ---------------------------------------------------------------------------
# 1. All Orders
# ---------------------------------------------------------------------------
@router.get("/all-orders")
def get_all_orders(
    status: Optional[str] = None,
    payment_status: Optional[str] = None,
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    clauses = []
    params: dict = {"limit": limit, "offset": offset}
    if status:
        clauses.append("LOWER(o.status) = :status")
        params["status"] = status.lower().strip()
    if payment_status:
        clauses.append("LOWER(o.payment_status) = :payment_status")
        params["payment_status"] = payment_status.lower().strip()
    where = ("WHERE " + " AND ".join(clauses)) if clauses else ""

    rows = db.execute(
        text(f"""
            SELECT
                o.id, o.order_number, o.total_amount, o.status,
                o.payment_status, o.placed_at,
                d.tracking_number, d.status AS delivery_status,
                d.estimated_delivery, d.delivered_at
            FROM orders o
            LEFT JOIN deliveries d ON d.order_id = o.id
            {where}
            ORDER BY o.placed_at DESC, o.id DESC
            LIMIT :limit OFFSET :offset
        """),
        params,
    ).mappings().all()

    total = int(db.execute(text(f"SELECT COUNT(*) FROM orders o {where}"), params).scalar() or 0)

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["orders", "deliveries"],
        "total": total,
        "orders": [
            {
                "id": int(r["id"]),
                "order_number": r["order_number"],
                "total_amount": round(float(r["total_amount"] or 0), 2),
                "status": r["status"],
                "payment_status": r["payment_status"],
                "placed_at": str(r["placed_at"]) if r["placed_at"] else None,
                "tracking_number": r["tracking_number"],
                "delivery_status": r["delivery_status"],
                "estimated_delivery": str(r["estimated_delivery"]) if r["estimated_delivery"] else None,
                "delivered_at": str(r["delivered_at"]) if r["delivered_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 2. Order Management (orders + line items summary)
# ---------------------------------------------------------------------------
@router.get("/order-management")
def get_order_management(db: Session = Depends(get_db)):
    summary = db.execute(
        text("""
            SELECT
                COUNT(*) AS total_orders,
                COALESCE(SUM(total_amount), 0) AS total_value,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(payment_status,'')) IN ('paid','completed','success') THEN 1 ELSE 0 END), 0) AS paid_orders,
                COALESCE(SUM(CASE WHEN LOWER(COALESCE(payment_status,'')) NOT IN ('paid','completed','success') THEN 1 ELSE 0 END), 0) AS unpaid_orders
            FROM orders
        """)
    ).mappings().first()

    items_summary = db.execute(
        text("""
            SELECT
                COUNT(*) AS total_line_items,
                COALESCE(SUM(quantity), 0) AS total_units,
                COALESCE(SUM(total_price), 0) AS total_items_value
            FROM order_items
        """)
    ).mappings().first()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["orders", "order_items", "payments"],
        "summary": {
            "total_orders": int(summary["total_orders"]),
            "total_value": round(float(summary["total_value"]), 2),
            "paid_orders": int(summary["paid_orders"]),
            "unpaid_orders": int(summary["unpaid_orders"]),
            "total_line_items": int(items_summary["total_line_items"]),
            "total_units": int(items_summary["total_units"]),
            "total_items_value": round(float(items_summary["total_items_value"]), 2),
        },
    }


# ---------------------------------------------------------------------------
# 3. Order Status breakdown
# ---------------------------------------------------------------------------
@router.get("/order-status")
def get_order_status(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                COALESCE(LOWER(status), 'unknown') AS status,
                COUNT(*) AS count,
                COALESCE(SUM(total_amount), 0) AS total_amount
            FROM orders
            GROUP BY COALESCE(LOWER(status), 'unknown')
            ORDER BY count DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["orders"],
        "statuses": [
            {"status": r["status"], "count": int(r["count"]), "total_amount": round(float(r["total_amount"]), 2)}
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 4. Returns & Refunds
# ---------------------------------------------------------------------------
@router.get("/returns-refunds")
def get_returns_refunds(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                r.id, r.payment_id, r.amount, r.reason, r.status, r.created_at,
                p.order_id, p.gateway, p.gateway_txn_id
            FROM refunds r
            LEFT JOIN payments p ON p.id = r.payment_id
            ORDER BY r.created_at DESC, r.id DESC
        """)
    ).mappings().all()

    total_amount = sum(float(r["amount"] or 0) for r in rows)

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["refunds", "payments"],
        "total_refunds": len(rows),
        "total_refund_amount": round(total_amount, 2),
        "refunds": [
            {
                "id": int(r["id"]),
                "payment_id": int(r["payment_id"]) if r["payment_id"] is not None else None,
                "order_id": int(r["order_id"]) if r["order_id"] is not None else None,
                "amount": round(float(r["amount"] or 0), 2),
                "reason": r["reason"],
                "status": r["status"],
                "gateway": r["gateway"],
                "gateway_txn_id": r["gateway_txn_id"],
                "created_at": str(r["created_at"]) if r["created_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 5. Cancellations
# ---------------------------------------------------------------------------
@router.get("/cancellations")
def get_cancellations(db: Session = Depends(get_db)):
    cancelled_orders = db.execute(
        text("""
            SELECT id, order_number, total_amount, status, payment_status, placed_at
            FROM orders
            WHERE LOWER(COALESCE(status, '')) IN ('cancelled', 'canceled')
            ORDER BY placed_at DESC
        """)
    ).mappings().all()

    cancelled_appts = db.execute(
        text("""
            SELECT id, pet_id, doctor_id, appointment_date, appointment_time, appointment_type, status, consultation_fee
            FROM appointments
            WHERE LOWER(COALESCE(status, '')) IN ('cancelled', 'canceled')
            ORDER BY appointment_date DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["orders", "appointments"],
        "cancelled_orders_count": len(cancelled_orders),
        "cancelled_orders_value": round(sum(float(o["total_amount"] or 0) for o in cancelled_orders), 2),
        "cancelled_appointments_count": len(cancelled_appts),
        "cancelled_appointments_value": round(sum(float(a["consultation_fee"] or 0) for a in cancelled_appts), 2),
        "cancelled_orders": [
            {
                "id": int(o["id"]),
                "order_number": o["order_number"],
                "total_amount": round(float(o["total_amount"] or 0), 2),
                "status": o["status"],
                "payment_status": o["payment_status"],
                "placed_at": str(o["placed_at"]) if o["placed_at"] else None,
            }
            for o in cancelled_orders
        ],
        "cancelled_appointments": [
            {
                "id": int(a["id"]),
                "pet_id": int(a["pet_id"]) if a["pet_id"] is not None else None,
                "doctor_id": int(a["doctor_id"]) if a["doctor_id"] is not None else None,
                "appointment_date": str(a["appointment_date"]) if a["appointment_date"] else None,
                "appointment_type": a["appointment_type"],
                "status": a["status"],
                "consultation_fee": round(float(a["consultation_fee"] or 0), 2),
            }
            for a in cancelled_appts
        ],
    }


# ---------------------------------------------------------------------------
# 6. Delivery Performance
# ---------------------------------------------------------------------------
@router.get("/delivery-performance")
def get_delivery_performance(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                COALESCE(LOWER(status), 'unknown') AS status,
                COUNT(*) AS count
            FROM deliveries
            GROUP BY COALESCE(LOWER(status), 'unknown')
        """)
    ).mappings().all()

    total_deliveries = sum(int(r["count"]) for r in rows)
    delivered = sum(int(r["count"]) for r in rows if r["status"] in ("delivered", "completed"))

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries", "orders"],
        "total_deliveries": total_deliveries,
        "delivered_count": delivered,
        "delivery_success_rate": round((delivered / total_deliveries) * 100, 2) if total_deliveries > 0 else 0.0,
        "by_status": [{"status": r["status"], "count": int(r["count"])} for r in rows],
    }


# ---------------------------------------------------------------------------
# 7. 60-Minute Delivery
# ---------------------------------------------------------------------------
@router.get("/delivery-60min")
def get_delivery_60min(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                d.id, d.order_id, d.tracking_number, d.status,
                o.placed_at, d.delivered_at,
                TIMESTAMPDIFF(MINUTE, o.placed_at, d.delivered_at) AS delivery_minutes
            FROM deliveries d
            INNER JOIN orders o ON o.id = d.order_id
            WHERE o.placed_at IS NOT NULL AND d.delivered_at IS NOT NULL
            ORDER BY d.delivered_at DESC
        """)
    ).mappings().all()

    total_measured = len(rows)
    within_60 = [r for r in rows if r["delivery_minutes"] is not None and int(r["delivery_minutes"]) <= 60]
    avg_minutes = (
        round(sum(int(r["delivery_minutes"]) for r in rows) / total_measured, 2)
        if total_measured > 0
        else None
    )

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries", "orders"],
        "sla_target_minutes": 60,
        "total_measured_deliveries": total_measured,
        "within_60min_count": len(within_60),
        "sla_compliance_percentage": round((len(within_60) / total_measured) * 100, 2) if total_measured > 0 else 0.0,
        "average_delivery_minutes": avg_minutes,
        "deliveries": [
            {
                "id": int(r["id"]),
                "order_id": int(r["order_id"]),
                "tracking_number": r["tracking_number"],
                "status": r["status"],
                "placed_at": str(r["placed_at"]),
                "delivered_at": str(r["delivered_at"]),
                "delivery_minutes": int(r["delivery_minutes"]),
                "met_sla": int(r["delivery_minutes"]) <= 60,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 8. Operations Dashboard (combined live snapshot)
# ---------------------------------------------------------------------------
@router.get("/dashboard")
def get_operations_dashboard(db: Session = Depends(get_db)):
    counts = {}
    for table in [
        "orders",
        "order_items",
        "payments",
        "refunds",
        "deliveries",
        "appointments",
        "consultations",
        "prescriptions",
        "service_bookings",
        "doctors",
        "clinics_hospitals",
        "products",
        "inventory",
    ]:
        counts[table] = int(db.execute(text(f"SELECT COUNT(*) FROM `{table}`")).scalar() or 0)

    low_stock = db.execute(
        text("""
            SELECT COUNT(*) FROM inventory
            WHERE available_quantity <= COALESCE(reorder_level, 0)
        """)
    ).scalar() or 0

    return {
        "source_database": "zenve_main_db",
        "table_counts": counts,
        "low_stock_items": int(low_stock),
    }
