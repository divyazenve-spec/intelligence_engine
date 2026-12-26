"""Real-time Pets & Pet Health Analytics APIs.

All 9 modules read directly from the existing `zenve_main_db` tables using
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
# 1. All Pets
# ---------------------------------------------------------------------------
@router.get("/all-pets")
def get_all_pets(
    species: Optional[str] = None,
    db: Session = Depends(get_db),
):
    where = ""
    params: dict = {}
    if species:
        where = "WHERE LOWER(p.species) = :species"
        params["species"] = species.lower().strip()

    rows = db.execute(
        text(f"""
            SELECT
                p.id, p.parent_id, pp.full_name AS owner_name, pp.city AS owner_city,
                p.name, p.species, p.breed, p.gender, p.weight_kg, p.is_active
            FROM pets p
            LEFT JOIN pet_parents pp ON pp.id = p.parent_id
            {where}
            ORDER BY p.id ASC
        """),
        params,
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pets", "pet_parents"],
        "count": len(rows),
        "pets": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 2. Pet Profiles (with counts of visits, records, vaccines, prescriptions)
# ---------------------------------------------------------------------------
@router.get("/profiles")
def get_pet_profiles(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                p.id, p.name, p.species, p.breed, p.gender, p.weight_kg, p.is_active,
                pp.full_name AS owner_name, pp.city AS owner_city,
                COUNT(DISTINCT a.id) AS appointments_count,
                COUNT(DISTINCT mr.id) AS health_records_count,
                COUNT(DISTINCT v.id) AS vaccinations_count,
                COUNT(DISTINCT pr.id) AS prescriptions_count
            FROM pets p
            LEFT JOIN pet_parents pp ON pp.id = p.parent_id
            LEFT JOIN appointments a ON a.pet_id = p.id
            LEFT JOIN medical_records mr ON mr.pet_id = p.id
            LEFT JOIN vaccinations v ON v.pet_id = p.id
            LEFT JOIN prescriptions pr ON pr.pet_id = p.id
            GROUP BY p.id, p.name, p.species, p.breed, p.gender, p.weight_kg, p.is_active, pp.full_name, pp.city
            ORDER BY p.id ASC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pets", "pet_parents", "appointments", "medical_records", "vaccinations", "prescriptions"],
        "count": len(rows),
        "profiles": [dict(r) for r in rows],
    }


# ---------------------------------------------------------------------------
# 3. Pet Health Records
# ---------------------------------------------------------------------------
@router.get("/health-records")
def get_pet_health_records(
    pet_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    where = "WHERE mr.pet_id = :pet_id" if pet_id is not None else ""
    params = {"pet_id": pet_id} if pet_id is not None else {}

    rows = db.execute(
        text(f"""
            SELECT
                mr.id, mr.pet_id, p.name AS pet_name, mr.record_type,
                mr.title, mr.diagnosis, mr.record_date
            FROM medical_records mr
            LEFT JOIN pets p ON p.id = mr.pet_id
            {where}
            ORDER BY mr.record_date DESC, mr.id DESC
        """),
        params,
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["medical_records", "pets"],
        "count": len(rows),
        "records": [
            {
                "id": int(r["id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "pet_name": r["pet_name"],
                "record_type": r["record_type"],
                "title": r["title"],
                "diagnosis": r["diagnosis"],
                "record_date": str(r["record_date"]) if r["record_date"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 4. Vaccination Records
# ---------------------------------------------------------------------------
@router.get("/vaccinations")
def get_vaccination_records(
    pet_id: Optional[int] = None,
    db: Session = Depends(get_db),
):
    where = "WHERE v.pet_id = :pet_id" if pet_id is not None else ""
    params = {"pet_id": pet_id} if pet_id is not None else {}

    rows = db.execute(
        text(f"""
            SELECT
                v.id, v.pet_id, p.name AS pet_name, v.vaccine_name,
                v.administered_on, v.next_due_on, v.batch_number
            FROM vaccinations v
            LEFT JOIN pets p ON p.id = v.pet_id
            {where}
            ORDER BY v.administered_on DESC, v.id DESC
        """),
        params,
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["vaccinations", "pets"],
        "count": len(rows),
        "vaccinations": [
            {
                "id": int(r["id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "pet_name": r["pet_name"],
                "vaccine_name": r["vaccine_name"],
                "administered_on": str(r["administered_on"]) if r["administered_on"] else None,
                "next_due_on": str(r["next_due_on"]) if r["next_due_on"] else None,
                "batch_number": r["batch_number"],
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 5. Treatment History
# ---------------------------------------------------------------------------
@router.get("/treatment-history")
def get_treatment_history(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                c.id AS consultation_id,
                a.pet_id,
                p.name AS pet_name,
                c.consultation_mode,
                c.diagnosis,
                c.follow_up_date,
                c.created_at
            FROM consultations c
            LEFT JOIN appointments a ON a.id = c.appointment_id
            LEFT JOIN pets p ON p.id = a.pet_id
            ORDER BY c.created_at DESC, c.id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["consultations", "appointments", "pets"],
        "count": len(rows),
        "treatments": [
            {
                "consultation_id": int(r["consultation_id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "pet_name": r["pet_name"],
                "consultation_mode": r["consultation_mode"],
                "diagnosis": r["diagnosis"],
                "follow_up_date": str(r["follow_up_date"]) if r["follow_up_date"] else None,
                "created_at": str(r["created_at"]) if r["created_at"] else None,
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 6. Prescription History
# ---------------------------------------------------------------------------
@router.get("/prescription-history")
def get_prescription_history(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT id, doctor_id, pet_id, doc_name, pet_name, owner_name, valid_until, created_at
            FROM prescriptions
            ORDER BY created_at DESC, id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["prescriptions"],
        "count": len(rows),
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
# 7. Purchase History
# ---------------------------------------------------------------------------
@router.get("/purchase-history")
def get_pet_purchase_history(db: Session = Depends(get_db)):
    rows = db.execute(
        text("""
            SELECT
                a.id AS appointment_id, a.pet_id, p.name AS pet_name,
                a.appointment_date, a.appointment_type, a.status,
                a.payment_status, a.consultation_fee
            FROM appointments a
            LEFT JOIN pets p ON p.id = a.pet_id
            ORDER BY a.appointment_date DESC, a.id DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["appointments", "pets"],
        "note": "No pet_id foreign key exists on `orders` (0 rows); purchase history reflects veterinary appointment fees.",
        "count": len(rows),
        "purchases": [
            {
                "appointment_id": int(r["appointment_id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "pet_name": r["pet_name"],
                "date": str(r["appointment_date"]) if r["appointment_date"] else None,
                "type": r["appointment_type"],
                "status": r["status"],
                "payment_status": r["payment_status"],
                "amount": round(float(r["consultation_fee"] or 0), 2),
            }
            for r in rows
        ],
    }


# ---------------------------------------------------------------------------
# 8. Pet Analytics
# ---------------------------------------------------------------------------
@router.get("/analytics")
def get_pet_analytics(db: Session = Depends(get_db)):
    total = int(db.execute(text("SELECT COUNT(*) FROM pets")).scalar() or 0)
    by_species = db.execute(
        text("""
            SELECT COALESCE(NULLIF(TRIM(species), ''), 'Unknown') AS species, COUNT(*) AS count,
                   ROUND(AVG(weight_kg), 2) AS avg_weight_kg
            FROM pets
            GROUP BY COALESCE(NULLIF(TRIM(species), ''), 'Unknown')
            ORDER BY count DESC
        """)
    ).mappings().all()

    by_breed = db.execute(
        text("""
            SELECT COALESCE(NULLIF(TRIM(breed), ''), 'Unknown') AS breed, COUNT(*) AS count
            FROM pets
            GROUP BY COALESCE(NULLIF(TRIM(breed), ''), 'Unknown')
            ORDER BY count DESC
        """)
    ).mappings().all()

    by_gender = db.execute(
        text("""
            SELECT COALESCE(NULLIF(TRIM(gender), ''), 'Unknown') AS gender, COUNT(*) AS count
            FROM pets
            GROUP BY COALESCE(NULLIF(TRIM(gender), ''), 'Unknown')
            ORDER BY count DESC
        """)
    ).mappings().all()

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["pets"],
        "total_pets": total,
        "by_species": [
            {"species": r["species"], "count": int(r["count"]), "avg_weight_kg": float(r["avg_weight_kg"]) if r["avg_weight_kg"] is not None else None}
            for r in by_species
        ],
        "by_breed": [{"breed": r["breed"], "count": int(r["count"])} for r in by_breed],
        "by_gender": [{"gender": r["gender"], "count": int(r["count"])} for r in by_gender],
    }


# ---------------------------------------------------------------------------
# 9. Pet Health Insights
# ---------------------------------------------------------------------------
@router.get("/health-insights")
def get_pet_health_insights(
    due_days: int = Query(30, ge=1, le=365),
    db: Session = Depends(get_db),
):
    cutoff = (date.today() + timedelta(days=due_days)).isoformat()

    upcoming_vacc = db.execute(
        text("""
            SELECT v.id, v.pet_id, p.name AS pet_name, v.vaccine_name, v.next_due_on
            FROM vaccinations v
            LEFT JOIN pets p ON p.id = v.pet_id
            WHERE v.next_due_on IS NOT NULL AND v.next_due_on <= :cutoff
            ORDER BY v.next_due_on ASC
        """),
        {"cutoff": cutoff},
    ).mappings().all()

    top_diagnoses = db.execute(
        text("""
            SELECT COALESCE(NULLIF(TRIM(diagnosis), ''), 'Unspecified') AS diagnosis, COUNT(*) AS count
            FROM consultations
            GROUP BY COALESCE(NULLIF(TRIM(diagnosis), ''), 'Unspecified')
            ORDER BY count DESC
            LIMIT 10
        """)
    ).mappings().all()

    pets_without_records = int(
        db.execute(
            text("""
                SELECT COUNT(*) FROM pets p
                LEFT JOIN medical_records mr ON mr.pet_id = p.id
                WHERE mr.id IS NULL
            """)
        ).scalar()
        or 0
    )

    return {
        "source_database": "zenve_main_db",
        "source_tables": ["vaccinations", "consultations", "pets", "medical_records"],
        "upcoming_vaccinations_due": [
            {
                "id": int(r["id"]),
                "pet_id": int(r["pet_id"]) if r["pet_id"] is not None else None,
                "pet_name": r["pet_name"],
                "vaccine_name": r["vaccine_name"],
                "next_due_on": str(r["next_due_on"]),
            }
            for r in upcoming_vacc
        ],
        "top_diagnoses": [{"diagnosis": r["diagnosis"], "count": int(r["count"])} for r in top_diagnoses],
        "pets_without_medical_records": pets_without_records,
    }
