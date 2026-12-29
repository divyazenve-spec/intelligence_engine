"""SQLAlchemy engine, session factory, and FastAPI dependency."""
import logging
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker

from app.core.config import settings

logger = logging.getLogger("zenve.db")


class Base(DeclarativeBase):
    """Shared declarative base for all ORM models."""


def _build_engine():
    db_url = settings.database_url
    if "sqlite" in db_url:
        return create_engine(
            db_url,
            pool_pre_ping=True,
            connect_args={"check_same_thread": False},
        )

    try:
        eng = create_engine(
            db_url,
            pool_pre_ping=True,
            pool_recycle=3600,
            connect_args={"charset": "utf8mb4"},
        )
        with eng.connect() as conn:
            pass
        return eng
    except Exception as exc:
        logger.warning(
            "Could not connect to MySQL database at %s:%s (%s). Falling back to local SQLite database.",
            settings.mysql_host,
            settings.mysql_port,
            exc,
        )
        sqlite_file = Path(__file__).resolve().parents[2] / "zenve.db"
        sqlite_url = f"sqlite:///{sqlite_file}"
        return create_engine(
            sqlite_url,
            pool_pre_ping=True,
            connect_args={"check_same_thread": False},
        )


engine = _build_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    """FastAPI dependency that yields a SQLAlchemy session and closes it on teardown."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
