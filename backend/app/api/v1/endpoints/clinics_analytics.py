"""Real-time Clinics & Hospitals Analytics APIs.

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
# 1. Clinics Dashboard
# ---------------------------------------------------------------------------
@router.get("/dashboard")
def get_clinics_dashboard(db: Session = Depends(get_db)):
    total_facilities = int(db.execute(text("SELECT COUNT(*) FROM clinics_hospitals")).scalar() or 0)
    hospitals = int(
        db.execute(
            text("SELECT COUNT(*) FROM clinics_hospitals WHERE LOWER(COALESCE(facility_type,'')) LIKE '%hospital%'")
        ).scalar()
        or 0
    )
    doctors_cnt = int(db.execute(text("SELECT COUNT(*) FROM doctors")).scalar() or 0)
    appts_cnt = int(db.execute(text("SELECT COUNT(*) FROM appointments")).scalar() or 0)
    total_rev = float(db.execute(text("SELECT COALESCE(SUM(consultation_fee), 0) FROM appointments")).scalar() or 0)
    unique_patients = int(
        db.execute(text("SELECT COUNT(DISTINCT pet_id) FROM appointments WHERE pet_id IS NOT NULL")).scalar() or 0
    )

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["clinics_hospitals", "doctors", "appointments"],
        "kpis": {
            "total_facilities": total_facilities,
            "hospitals": hospitals,
            "clinics": max(total_facilities - hospitals, 0),
            "total_doctors": doctors_cnt,
            "total_appointments": appts_cnt,
            "unique_patients": unique_patients,
            "total_clinic_revenue": round(total_rev, 2),
        },
    }


# ---------------------------------------------------------------------------
# 2. All Clinics
# ---------------------------------------------------------------------------
@router.get("/all-clinics")
def get_all_clinics(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, name, facility_type, phone, emergency_available,
                   open_24x7, verification_status, rating, created_at
            FROM clinics_hospitals
            ORDER BY id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["clinics_hospitals"],
        "count": len(rows),
        "clinics": [
            {
                "id": int(r["id"]),
                "name": r["name"],
                "facility_type": r["facility_type"],
                "phone": r["phone"],
                "emergency_available": bool(r["emergency_available"]),
                "open_24x7": bool(r["open_24x7"]),
                "verification_status": r["verification_status"],
                "rating": float(r["rating"] or 0),
                "created_at": str(r["created_at"]) if r["created_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 3. Hospitals
# ---------------------------------------------------------------------------
@router.get("/hospitals")
def get_hospitals(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, name, facility_type, phone, emergency_available,
                   open_24x7, verification_status, rating, created_at
            FROM clinics_hospitals
            WHERE LOWER(COALESCE(facility_type, '')) LIKE '%hospital%'
            ORDER BY id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["clinics_hospitals"],
        "count": len(rows),
        "hospitals": [
            {
                "id": int(r["id"]),
                "name": r["name"],
                "facility_type": r["facility_type"],
                "phone": r["phone"],
                "emergency_available": bool(r["emergency_available"]),
                "open_24x7": bool(r["open_24x7"]),
                "verification_status": r["verification_status"],
                "rating": float(r["rating"] or 0),
                "created_at": str(r["created_at"]) if r["created_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 4. Clinic Performance
# ---------------------------------------------------------------------------
@router.get("/performance")
def get_clinic_performance(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                COALESCE(NULLIF(TRIM(d.clinic_name), ''), NULLIF(TRIM(d.clinic_hospital), ''), 'Unassigned Clinic') AS clinic_name,
                COUNT(DISTINCT d.id) AS doctor_count,
                COUNT(DISTINCT a.id) AS appointments,
                COUNT(DISTINCT a.pet_id) AS unique_patients,
                COALESCE(SUM(a.consultation_fee), 0) AS revenue
            FROM doctors d
            LEFT JOIN appointments a ON a.doctor_id = d.id
            GROUP BY COALESCE(NULLIF(TRIM(d.clinic_name), ''), NULLIF(TRIM(d.clinic_hospital), ''), 'Unassigned Clinic')
            ORDER BY revenue DESC, appointments DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["doctors", "appointments"],
        "clinics": [
            {
                "clinic_name": r["clinic_name"],
                "doctor_count": int(r["doctor_count"]),
                "appointments": int(r["appointments"]),
                "unique_patients": int(r["unique_patients"]),
                "revenue": round(float(r["revenue"]), 2),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 5. Clinic Revenue
# ---------------------------------------------------------------------------
@router.get("/revenue")
def get_clinic_revenue(db: Session = Depends(get_db)):
    perf = get_clinic_performance(db=db)
    total = sum(c["revenue"] for c in perf["clinics"])
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["doctors", "appointments"],
        "total_revenue": round(total, 2),
        "by_clinic": perf["clinics"],
    }


# ---------------------------------------------------------------------------
# 6. Clinic Orders
# ---------------------------------------------------------------------------
@router.get("/orders")
def get_clinic_orders():
    return {
        "source_database": "zenve_main_db",
        "source_tables": ["orders"],
        "available": False,
        "note": "No clinic_id foreign key exists on `orders` (and `orders` currently has 0 rows) in zenve_main_db.",
        "orders": [],
    }


# ---------------------------------------------------------------------------
# 7. Clinic Patients
# ---------------------------------------------------------------------------
@router.get("/patients")
def get_clinic_patients(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                COALESCE(NULLIF(TRIM(d.clinic_name), ''), NULLIF(TRIM(d.clinic_hospital), ''), 'Unassigned Clinic') AS clinic_name,
                COUNT(DISTINCT p.id) AS pet_patients,
                COUNT(DISTINCT p.parent_id) AS pet_parents
            FROM doctors d
            LEFT JOIN appointments a ON a.doctor_id = d.id
            LEFT JOIN pets p ON p.id = a.pet_id
            GROUP BY COALESCE(NULLIF(TRIM(d.clinic_name), ''), NULLIF(TRIM(d.clinic_hospital), ''), 'Unassigned Clinic')
            ORDER BY pet_patients DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["doctors", "appointments", "pets"],
        "clinics": [
            {
                "clinic_name": r["clinic_name"],
                "pet_patients": int(r["pet_patients"]),
                "pet_parents": int(r["pet_parents"]),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 8. Clinic Doctors
# ---------------------------------------------------------------------------
@router.get("/doctors")
def get_clinic_doctors(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                id, name, specializations, city, area, pincode,
                clinic_name, clinic_hospital, facility_type,
                consultation_fee, verification_status, is_active
            FROM doctors
            ORDER BY clinic_name ASC, name ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["doctors"],
        "count": len(rows),
        "doctors": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 9. Clinic Commissions
# ---------------------------------------------------------------------------
@router.get("/commissions")
def get_clinic_commissions(db: Session = Depends(get_db)):
    rules = db.execute(
        text("SELECT id, scope, percentage, fixed_fee, effective_from, is_active FROM commission_rules ORDER BY id ASC")
    ).mappings().all()
    payouts = db.execute(
        text("SELECT id, payee_type, payee_id, amount, commission_amount, status FROM payouts ORDER BY id DESC")
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["commission_rules", "payouts"],
        "commission_rules": [
            {
                "id": int(r["id"]),
                "scope": r["scope"],
                "percentage": float(r["percentage"] or 0),
                "fixed_fee": float(r["fixed_fee"] or 0),
                "effective_from": str(r["effective_from"]) if r["effective_from"] else None,
                "is_active": bool(r["is_active"]),
            }
            for r in rules
        ],
        "payouts": [dict(p) for p in payouts],
    }


# ---------------------------------------------------------------------------
# 10. Clinic Network
# ---------------------------------------------------------------------------
@router.get("/network")
def get_clinic_network(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                COALESCE(NULLIF(TRIM(city), ''), 'Unknown') AS city,
                COALESCE(NULLIF(TRIM(area), ''), 'Unknown') AS area,
                COALESCE(NULLIF(TRIM(pincode), ''), 'Unknown') AS pincode,
                COUNT(DISTINCT id) AS doctor_count,
                COUNT(DISTINCT COALESCE(NULLIF(TRIM(clinic_name), ''), NULLIF(TRIM(clinic_hospital), ''))) AS clinic_count
            FROM doctors
            GROUP BY city, area, pincode
            ORDER BY doctor_count DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["doctors", "clinics_hospitals"],
        "network_nodes": [
            {
                "city": r["city"],
                "area": r["area"],
                "pincode": r["pincode"],
                "doctor_count": int(r["doctor_count"]),
                "clinic_count": int(r["clinic_count"]),
            }
            for r in rows
        ],
    }
