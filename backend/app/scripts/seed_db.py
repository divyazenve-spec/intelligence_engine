"""Database initialization and sample data seed script."""
import logging
from pathlib import Path
from sqlalchemy import text
from app.core.database import engine, Base, SessionLocal
from app.models import DailyMetric, Sale

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed_db")


def init_database():
    """Initializes tables and verifies connection to the database."""
    logger.info("Initializing database schema...")
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database schema initialized successfully.")
    except Exception as exc:
        logger.warning("Could not automatically create schema: %s", exc)


def seed_demo_data():
    """Seeds default sample records if tables are empty."""
    db = SessionLocal()
    try:
        sales_count = db.query(Sale).count()
        if sales_count > 0:
            logger.info("Database already contains data (%d sales records). Skipping seed.", sales_count)
            return

        logger.info("Seeding initial 30-day baseline data...")
        sample_path = Path(__file__).resolve().parents[3] / "database" / "init" / "02_sample_data.sql"
        if sample_path.is_file():
            sql = sample_path.read_text(encoding="utf-8")
            for stmt in sql.split(";"):
                stmt = stmt.strip()
                if stmt:
                    db.execute(text(stmt))
            db.commit()
            logger.info("Successfully seeded database with sample records.")
        else:
            logger.warning("Sample SQL file not found at %s", sample_path)
    except Exception as exc:
        logger.error("Failed to seed database: %s", exc)
        db.rollback()
    finally:
        db.close()


if __name__ == "__main__":
    init_database()
    seed_demo_data()
