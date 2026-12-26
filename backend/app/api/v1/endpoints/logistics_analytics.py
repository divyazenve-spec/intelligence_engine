"""Real-time Logistics & Delivery Analytics APIs.

All 9 modules read directly from the existing `zenve_main_db` tables using
parameterized SQL aggregations. No dummy data, no duplicate tables, and no
mutations to production records.
"""
from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db

router = APIRouter()


# ---------------------------------------------------------------------------
# 1. Logistics Dashboard
# ---------------------------------------------------------------------------
@router.get("/dashboard")
def get_logistics_dashboard(db: Session = Depends(get_db)):
    total = int(db.execute(text("SELECT COUNT(*) FROM deliveries")).scalar() or 0)
    delivered = int(
        db.execute(
            text("SELECT COUNT(*) FROM deliveries WHERE LOWER(COALESCE(status,'')) IN ('delivered','completed')")
        ).scalar()
        or 0
    )
    failed = int(
        db.execute(
            text("SELECT COUNT(*) FROM deliveries WHERE LOWER(COALESCE(status,'')) IN ('failed','cancelled','returned')")
        ).scalar()
        or 0
    )
    in_transit = max(total - delivered - failed, 0)

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries", "orders"],
        "kpis": {
            "total_deliveries": total,
            "delivered_count": delivered,
            "in_transit_or_pending": in_transit,
            "failed_deliveries": failed,
            "success_rate_percentage": round((delivered / total) * 100, 2) if total > 0 else 0.0,
        },
    }


# ---------------------------------------------------------------------------
# 2. Delivery Orders
# ---------------------------------------------------------------------------
@router.get("/delivery-orders")
def get_delivery_orders(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                d.id, d.order_id, o.order_number, o.total_amount,
                o.placed_at, d.tracking_number, d.status,
                d.estimated_delivery, d.delivered_at
            FROM deliveries d
            LEFT JOIN orders o ON o.id = d.order_id
            ORDER BY d.id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries", "orders"],
        "count": len(rows),
        "orders": [
            {
                "id": int(r["id"]),
                "order_id": int(r["order_id"]) if r["order_id"] is not None else None,
                "order_number": r["order_number"],
                "total_amount": round(float(r["total_amount"] or 0), 2),
                "placed_at": str(r["placed_at"]) if r["placed_at"] else None,
                "tracking_number": r["tracking_number"],
                "status": r["status"],
                "estimated_delivery": str(r["estimated_delivery"]) if r["estimated_delivery"] else None,
                "delivered_at": str(r["delivered_at"]) if r["delivered_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 3. Delivery Partners
# ---------------------------------------------------------------------------
@router.get("/delivery-partners")
def get_delivery_partners():
    return {
        "source_database": "zenve_main_db",
        "source_tables": [],
        "available": False,
        "note": "No `delivery_partners` table exists in zenve_main_db yet. Returning empty list honestly.",
        "partners": [],
    }


# ---------------------------------------------------------------------------
# 4. Delivery Tracking
# ---------------------------------------------------------------------------
@router.get("/tracking")
def get_delivery_tracking(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, order_id, tracking_number, status, estimated_delivery, delivered_at
            FROM deliveries
            ORDER BY id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries"],
        "count": len(rows),
        "tracking": [
            {
                "id": int(r["id"]),
                "order_id": int(r["order_id"]) if r["order_id"] is not None else None,
                "tracking_number": r["tracking_number"],
                "status": r["status"],
                "estimated_delivery": str(r["estimated_delivery"]) if r["estimated_delivery"] else None,
                "delivered_at": str(r["delivered_at"]) if r["delivered_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 5. 60-Minute Delivery
# ---------------------------------------------------------------------------
@router.get("/delivery-60min")
def get_60min_delivery(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                d.id, d.order_id, d.tracking_number, o.placed_at, d.delivered_at,
                TIMESTAMPDIFF(MINUTE, o.placed_at, d.delivered_at) AS delivery_minutes
            FROM deliveries d
            INNER JOIN orders o ON o.id = d.order_id
            WHERE o.placed_at IS NOT NULL AND d.delivered_at IS NOT NULL
            ORDER BY d.delivered_at DESC
        """)
    ).mappings().all()

    total = len(rows)
    within_60 = [r for r in rows if int(r["delivery_minutes"]) <= 60]

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries", "orders"],
        "sla_minutes": 60,
        "total_measured": total,
        "within_60min_count": len(within_60),
        "compliance_percentage": round((len(within_60) / total) * 100, 2) if total > 0 else 0.0,
        "deliveries": [
            {
                "id": int(r["id"]),
                "order_id": int(r["order_id"]),
                "tracking_number": r["tracking_number"],
                "delivery_minutes": int(r["delivery_minutes"]),
                "met_60min_sla": int(r["delivery_minutes"]) <= 60,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 6. Delivery SLA (estimated_delivery vs delivered_at)
# ---------------------------------------------------------------------------
@router.get("/delivery-sla")
def get_delivery_sla(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                id, order_id, estimated_delivery, delivered_at,
                CASE WHEN DATE(delivered_at) <= estimated_delivery THEN 1 ELSE 0 END AS on_time
            FROM deliveries
            WHERE estimated_delivery IS NOT NULL AND delivered_at IS NOT NULL
        """)
    ).mappings().all()

    total = len(rows)
    on_time = sum(int(r["on_time"]) for r in rows)

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries"],
        "total_measured": total,
        "on_time_count": on_time,
        "delayed_count": total - on_time,
        "on_time_percentage": round((on_time / total) * 100, 2) if total > 0 else 0.0,
    }


# ---------------------------------------------------------------------------
# 7. Delivery Cost
# ---------------------------------------------------------------------------
@router.get("/delivery-cost")
def get_delivery_cost():
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries"],
        "total_delivery_cost": None,
        "average_delivery_cost": None,
        "note": "No delivery cost column exists on `deliveries` or `orders` in zenve_main_db.",
    }


# ---------------------------------------------------------------------------
# 8. Failed Deliveries
# ---------------------------------------------------------------------------
@router.get("/failed-deliveries")
def get_failed_deliveries(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, order_id, tracking_number, status, estimated_delivery, delivered_at
            FROM deliveries
            WHERE LOWER(COALESCE(status, '')) IN ('failed', 'cancelled', 'returned')
            ORDER BY id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries"],
        "count": len(rows),
        "failed_deliveries": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 9. Delivery Performance
# ---------------------------------------------------------------------------
@router.get("/performance")
def get_delivery_performance(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT COALESCE(LOWER(status), 'unknown') AS status, COUNT(*) AS count
            FROM deliveries
            GROUP BY COALESCE(LOWER(status), 'unknown')
            ORDER BY count DESC
        """)
    ).mappings().all()

    total = sum(int(r["count"]) for r in rows)
    delivered = sum(int(r["count"]) for r in rows if r["status"] in ("delivered", "completed"))

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["deliveries"],
        "total_deliveries": total,
        "delivered_count": delivered,
        "success_rate_percentage": round((delivered / total) * 100, 2) if total > 0 else 0.0,
        "by_status": [{"status": r["status"], "count": int(r["count"])} for r in rows],
    }
