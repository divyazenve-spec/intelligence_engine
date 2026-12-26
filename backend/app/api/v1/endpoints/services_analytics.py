"""Real-time Veterinary Services & Clinical Analytics APIs.

All 9 modules read directly from the existing `zenve_main_db` tables using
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
# 1. Services Dashboard
# ---------------------------------------------------------------------------
@router.get("/dashboard")
def get_services_dashboard(db: Session = Depends(get_db)):
    appts = int(db.execute(text("SELECT COUNT(*) FROM appointments")).scalar() or 0)
    consults = int(db.execute(text("SELECT COUNT(*) FROM consultations")).scalar() or 0)
    vaccs = int(db.execute(text("SELECT COUNT(*) FROM vaccinations")).scalar() or 0)
    med_recs = int(db.execute(text("SELECT COUNT(*) FROM medical_records")).scalar() or 0)
    bookings = int(db.execute(text("SELECT COUNT(*) FROM service_bookings")).scalar() or 0)
    services_cnt = int(db.execute(text("SELECT COUNT(*) FROM services")).scalar() or 0)
    appt_rev = float(db.execute(text("SELECT COALESCE(SUM(consultation_fee), 0) FROM appointments")).scalar() or 0)
    booking_rev = float(db.execute(text("SELECT COALESCE(SUM(price), 0) FROM service_bookings")).scalar() or 0)

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["appointments", "consultations", "vaccinations", "medical_records", "service_bookings", "services"],
        "kpis": {
            "total_appointments": appts,
            "total_consultations": consults,
            "total_vaccinations": vaccs,
            "total_medical_records": med_recs,
            "total_service_bookings": bookings,
            "catalog_services_count": services_cnt,
            "total_service_revenue": round(appt_rev + booking_rev, 2),
        },
    }


# ---------------------------------------------------------------------------
# 2. Consultations
# ---------------------------------------------------------------------------
@router.get("/consultations")
def get_consultations(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    rows = db.execute(
        text("""
            SELECT
                c.id, c.appointment_id, c.consultation_mode, c.diagnosis,
                c.follow_up_date, c.created_at,
                a.doctor_id, a.pet_id, a.consultation_fee, a.status AS appointment_status
            FROM consultations c
            LEFT JOIN appointments a ON a.id = c.appointment_id
            ORDER BY c.created_at DESC, c.id DESC
            LIMIT :limit OFFSET :offset
        """),
        {"limit": limit, "offset": offset},
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["consultations", "appointments"],
        "count": len(rows),
        "consultations": [
            {
                "id": int(r["id"]),
                "appointment_id": int(r["appointment_id"]) if r["appointment_id"] is not None else None,
                "consultation_mode": r["consultation_mode"],
                "diagnosis": r["diagnosis"],
                "follow_up_date": str(r["follow_up_date"]) if r["follow_up_date"] else None,
                "created_at": str(r["created_at"]) if r["created_at"] else None,
                "doctor_id": int(r["doctor_id"]) if r["doctor_id"] is not None else None,
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "consultation_fee": round(float(r["consultation_fee"] or 0), 2),
                "appointment_status": r["appointment_status"],
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 3. Appointments
# ---------------------------------------------------------------------------
@router.get("/appointments")
def get_appointments(
    status: Optional[str] = None,
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    where = ""
    params: dict = {"limit": limit, "offset": offset}
    if status:
        where = "WHERE LOWER(status) = :status"
        params["status"] = status.lower().strip()

    rows = db.execute(
        text(f"""
            SELECT
                id, pet_id, doctor_id, appointment_date, appointment_time,
                appointment_type, status, payment_status, consultation_fee
            FROM appointments
            {where}
            ORDER BY appointment_date DESC, id DESC
            LIMIT :limit OFFSET :offset
        """),
        params,
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["appointments"],
        "count": len(rows),
        "appointments": [
            {
                "id": int(r["id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "doctor_id": int(r["doctor_id"]) if r["doctor_id"] is not None else None,
                "appointment_date": str(r["appointment_date"]) if r["appointment_date"] else None,
                "appointment_time": str(r["appointment_time"]) if r["appointment_time"] else None,
                "appointment_type": r["appointment_type"],
                "status": r["status"],
                "payment_status": r["payment_status"],
                "consultation_fee": round(float(r["consultation_fee"] or 0), 2),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 4. Treatments
# ---------------------------------------------------------------------------
@router.get("/treatments")
def get_treatments(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, pet_id, record_type, title, diagnosis, record_date
            FROM medical_records
            ORDER BY record_date DESC, id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["medical_records"],
        "count": len(rows),
        "treatments": [
            {
                "id": int(r["id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "record_type": r["record_type"],
                "title": r["title"],
                "diagnosis": r["diagnosis"],
                "record_date": str(r["record_date"]) if r["record_date"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 5. Vaccinations
# ---------------------------------------------------------------------------
@router.get("/vaccinations")
def get_vaccinations(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, pet_id, vaccine_name, administered_on, next_due_on, batch_number
            FROM vaccinations
            ORDER BY administered_on DESC, id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["vaccinations"],
        "count": len(rows),
        "vaccinations": [
            {
                "id": int(r["id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "vaccine_name": r["vaccine_name"],
                "administered_on": str(r["administered_on"]) if r["administered_on"] else None,
                "next_due_on": str(r["next_due_on"]) if r["next_due_on"] else None,
                "batch_number": r["batch_number"],
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 6. Diagnostics
# ---------------------------------------------------------------------------
@router.get("/diagnostics")
def get_diagnostics(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, pet_id, record_type, title, diagnosis, record_date
            FROM medical_records
            WHERE LOWER(COALESCE(record_type, '')) LIKE '%diag%'
               OR LOWER(COALESCE(record_type, '')) LIKE '%lab%'
               OR LOWER(COALESCE(record_type, '')) LIKE '%test%'
            ORDER BY record_date DESC, id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["medical_records"],
        "count": len(rows),
        "diagnostics": [
            {
                "id": int(r["id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "record_type": r["record_type"],
                "title": r["title"],
                "diagnosis": r["diagnosis"],
                "record_date": str(r["record_date"]) if r["record_date"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 7. Procedures
# ---------------------------------------------------------------------------
@router.get("/procedures")
def get_procedures(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, pet_id, record_type, title, diagnosis, record_date
            FROM medical_records
            WHERE LOWER(COALESCE(record_type, '')) LIKE '%proc%'
               OR LOWER(COALESCE(record_type, '')) LIKE '%surg%'
            ORDER BY record_date DESC, id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["medical_records"],
        "count": len(rows),
        "procedures": [
            {
                "id": int(r["id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "record_type": r["record_type"],
                "title": r["title"],
                "diagnosis": r["diagnosis"],
                "record_date": str(r["record_date"]) if r["record_date"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 8. Service Revenue
# ---------------------------------------------------------------------------
@router.get("/revenue")
def get_service_revenue(db: Session = Depends(get_db)):
    by_type = db.execute(
        text("""
            SELECT
                COALESCE(NULLIF(TRIM(appointment_type), ''), 'Unspecified') AS service_type,
                COUNT(*) AS count,
                COALESCE(SUM(consultation_fee), 0) AS revenue
            FROM appointments
            GROUP BY COALESCE(NULLIF(TRIM(appointment_type), ''), 'Unspecified')
            ORDER BY revenue DESC
        """)
    ).mappings().all()

    booking_rev = float(db.execute(text("SELECT COALESCE(SUM(price), 0) FROM service_bookings")).scalar() or 0)
    appt_rev = sum(float(r["revenue"] or 0) for r in by_type)

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["appointments", "service_bookings"],
        "appointment_revenue": round(appt_rev, 2),
        "service_bookings_revenue": round(booking_rev, 2),
        "total_service_revenue": round(appt_rev + booking_rev, 2),
        "by_appointment_type": [
            {"service_type": r["service_type"], "count": int(r["count"]), "revenue": round(float(r["revenue"]), 2)}
            for r in by_type
        ],
    }


# ---------------------------------------------------------------------------
# 9. Service Profitability
# ---------------------------------------------------------------------------
@router.get("/profitability")
def get_service_profitability():
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["appointments", "service_bookings"],
        "gross_profit": None,
        "profit_margin_percentage": None,
        "note": "No service cost / expense column exists in zenve_main_db, so profitability cannot be calculated without fabricated cost data.",
    }
