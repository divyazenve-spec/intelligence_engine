"""Real-time Customer Analytics APIs.

All 11 modules read directly from the existing `zenve_main_db` tables using
parameterized SQL aggregations. No dummy data, no duplicate tables, and no
mutations to production records. Contact details (email/phone) are omitted by
default pending RBAC authorization.
"""
from datetime import date, timedelta
from typing import Optional

from fastapi import APIRouter, Depends, Query
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.database import get_db

router = APIRouter()


def _customer_stats_rows(db: Session, search: Optional[str] = None):
    where = ""
    params: dict = {}
    if search:
        where = "WHERE pp.full_name LIKE :q OR pp.city LIKE :q"
        params["q"] = f"%{search}%"
    return db.execute(
        text(f"""
            SELECT
                pp.id, pp.full_name, pp.city, pp.created_at,
                COUNT(DISTINCT p.id) AS pet_count,
                COUNT(DISTINCT a.id) AS appointments_count,
                COALESCE(SUM(a.consultation_fee), 0) AS total_revenue,
                MIN(a.appointment_date) AS first_visit,
                MAX(a.appointment_date) AS last_visit
            FROM pet_parents pp
            LEFT JOIN pets p ON p.parent_id = pp.id
            LEFT JOIN appointments a ON a.pet_id = p.id
            {where}
            GROUP BY pp.id, pp.full_name, pp.city, pp.created_at
            ORDER BY total_revenue DESC, pp.id ASC
        """),
        params,
    ).mappings().all()


def _fmt_customer(r) -> dict:
    appts = int(r["appointments_count"])
    rev = round(float(r["total_revenue"]), 2)
    return {
        "id": int(r["id"]),
        "name": r["full_name"],
        "city": r["city"],
        "pet_count": int(r["pet_count"]),
        "appointments_count": appts,
        "total_revenue": rev,
        "average_order_value": round(rev / appts, 2) if appts > 0 else 0.0,
        "first_visit": str(r["first_visit"]) if r["first_visit"] else None,
        "last_visit": str(r["last_visit"]) if r["last_visit"] else None,
        "created_at": str(r["created_at"]) if r["created_at"] else None,
    }


# ---------------------------------------------------------------------------
# 1. Customer Dashboard
# ---------------------------------------------------------------------------
@router.get("/dashboard")
def get_customer_dashboard(db: Session = Depends(get_db)):
    rows = _customer_stats_rows(db)
    total = len(rows)
    active = sum(1 for r in rows if int(r["appointments_count"]) > 0)
    repeat = sum(1 for r in rows if int(r["appointments_count"]) > 1)
    total_rev = round(sum(float(r["total_revenue"]) for r in rows), 2)
    total_pets = int(db.execute(text("SELECT COUNT(*) FROM pets")).scalar() or 0)
    tickets = int(db.execute(text("SELECT COUNT(*) FROM support_tickets")).scalar() or 0)

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents", "pets", "appointments", "support_tickets"],
        "kpis": {
            "total_customers": total,
            "total_pets": total_pets,
            "active_customers": active,
            "repeat_customers": repeat,
            "retention_rate_percentage": round((repeat / active) * 100, 2) if active > 0 else 0.0,
            "total_customer_revenue": total_rev,
            "average_ltv": round(total_rev / total, 2) if total > 0 else 0.0,
            "support_tickets_count": tickets,
        },
    }


# ---------------------------------------------------------------------------
# 2. All Customers
# ---------------------------------------------------------------------------
@router.get("/all-customers")
def get_all_customers(
    search: Optional[str] = None,
    db: Session = Depends(get_db),
):
    rows = _customer_stats_rows(db, search=search)
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents", "pets", "appointments"],
        "privacy_note": "Contact details (email/phone) are omitted by default pending RBAC authorization.",
        "count": len(rows),
        "customers": [_fmt_customer(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 3. New Customers
# ---------------------------------------------------------------------------
@router.get("/new-customers")
def get_new_customers(
    days: int = Query(30, ge=1, le=3650),
    db: Session = Depends(get_db),
):
    cutoff = (date.today() - timedelta(days=days)).isoformat()
    rows = db.execute(
        text("""
            SELECT id, full_name, city, created_at
            FROM pet_parents
            WHERE DATE(created_at) >= :cutoff
            ORDER BY created_at DESC
        """),
        {"cutoff": cutoff},
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents"],
        "window_days": days,
        "count": len(rows),
        "customers": [
            {
                "id": int(r["id"]),
                "name": r["full_name"],
                "city": r["city"],
                "created_at": str(r["created_at"]) if r["created_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 4. Active Customers
# ---------------------------------------------------------------------------
@router.get("/active-customers")
def get_active_customers(db: Session = Depends(get_db)):
    rows = [r for r in _customer_stats_rows(db) if int(r["appointments_count"]) > 0]
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents", "pets", "appointments"],
        "count": len(rows),
        "customers": [_fmt_customer(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 5. Repeat Customers
# ---------------------------------------------------------------------------
@router.get("/repeat-customers")
def get_repeat_customers(db: Session = Depends(get_db)):
    rows = [r for r in _customer_stats_rows(db) if int(r["appointments_count"]) > 1]
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents", "pets", "appointments"],
        "count": len(rows),
        "customers": [_fmt_customer(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 6. Customer Lifetime Value (LTV)
# ---------------------------------------------------------------------------
@router.get("/lifetime-value")
def get_customer_ltv(db: Session = Depends(get_db)):
    rows = _customer_stats_rows(db)
    total_ltv = sum(float(r["total_revenue"]) for r in rows)
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents", "pets", "appointments"],
        "average_ltv": round(total_ltv / len(rows), 2) if rows else 0.0,
        "total_ltv": round(total_ltv, 2),
        "customers": [_fmt_customer(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 7. Customer Segmentation
# ---------------------------------------------------------------------------
@router.get("/segmentation")
def get_customer_segmentation(db: Session = Depends(get_db)):
    rows = _customer_stats_rows(db)
    by_city: dict = {}
    tiers = {"repeat_2plus": 0, "single_visit": 0, "registered_no_visit": 0}
    for r in rows:
        city = r["city"] or "Unknown"
        by_city[city] = by_city.get(city, 0) + 1
        appts = int(r["appointments_count"])
        if appts >= 2:
            tiers["repeat_2plus"] += 1
        elif appts == 1:
            tiers["single_visit"] += 1
        else:
            tiers["registered_no_visit"] += 1

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents", "pets", "appointments"],
        "by_activity_tier": tiers,
        "by_city": [{"city": c, "customers": n} for c, n in sorted(by_city.items(), key=lambda x: -x[1])],
    }


# ---------------------------------------------------------------------------
# 8. Customer Orders
# ---------------------------------------------------------------------------
@router.get("/orders")
def get_customer_orders():
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["orders"],
        "available": False,
        "note": "No customer/parent_id FK exists on `orders` (and `orders` currently has 0 rows) in zenve_main_db.",
        "orders": [],
    }


# ---------------------------------------------------------------------------
# 9. Customer Revenue
# ---------------------------------------------------------------------------
@router.get("/revenue")
def get_customer_revenue(db: Session = Depends(get_db)):
    rows = _customer_stats_rows(db)
    total = sum(float(r["total_revenue"]) for r in rows)
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents", "pets", "appointments"],
        "total_revenue": round(total, 2),
        "customers": [_fmt_customer(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 10. Customer Retention
# ---------------------------------------------------------------------------
@router.get("/retention")
def get_customer_retention(db: Session = Depends(get_db)):
    rows = _customer_stats_rows(db)
    total = len(rows)
    active = sum(1 for r in rows if int(r["appointments_count"]) > 0)
    repeat = sum(1 for r in rows if int(r["appointments_count"]) > 1)
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pet_parents", "pets", "appointments"],
        "total_customers": total,
        "active_customers": active,
        "repeat_customers": repeat,
        "repeat_rate_of_active_percentage": round((repeat / active) * 100, 2) if active > 0 else 0.0,
        "repeat_rate_of_total_percentage": round((repeat / total) * 100, 2) if total > 0 else 0.0,
    }


# ---------------------------------------------------------------------------
# 11. Customer Complaints
# ---------------------------------------------------------------------------
@router.get("/complaints")
def get_customer_complaints(db: Session = Depends(get_db)):
    rows = db.execute(
        text("SELECT * FROM support_tickets ORDER BY id DESC LIMIT 100")
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["support_tickets"],
        "count": len(rows),
        "complaints": [dict(r) for r in rows],
    }
