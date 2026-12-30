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

# ---------------------------------------------------------------------------
# Fashion Django database engine (optional, read-only analytical queries)
# ---------------------------------------------------------------------------
_fashion_engine = None
_fashion_engine_error: str | None = None
_fashion_engine_url_cached: str | None = None


def get_fashion_engine():
    """Return a SQLAlchemy Engine for the Fashion DB, or fall back to main engine.

    Never raises during app startup; connection errors are captured and surfaced
    by get_fashion_connection_info() so dashboards render a clear status banner.
    """
    global _fashion_engine, _fashion_engine_error, _fashion_engine_url_cached

    configured_url = settings.fashion_database_url
    if not configured_url:
        _fashion_engine_error = None
        return engine

    if _fashion_engine is not None and _fashion_engine_url_cached == configured_url:
        return _fashion_engine

    try:
        kwargs = {"pool_pre_ping": True}
        if "sqlite" in configured_url:
            kwargs["connect_args"] = {"check_same_thread": False}
        else:
            kwargs["pool_recycle"] = 3600
            if configured_url.startswith("mysql"):
                kwargs["connect_args"] = {"charset": "utf8mb4", "connect_timeout": 5}
            else:
                kwargs["connect_args"] = {"connect_timeout": 5}
        eng = create_engine(configured_url, **kwargs)
        with eng.connect():
            pass
        _fashion_engine = eng
        _fashion_engine_url_cached = configured_url
        _fashion_engine_error = None
        logger.info("Connected to dedicated Zenve Fashion database.")
        return _fashion_engine
    except Exception as exc:
        _fashion_engine_error = str(exc)
        logger.warning("Could not connect to dedicated Fashion database (%s).", exc)
        return None


def get_fashion_connection_info() -> dict:
    """Return connection source metadata without exposing credentials."""
    configured = bool(settings.fashion_database_url)
    return {
        "dedicated_configured": configured,
        "dialect": (
            settings.fashion_db_dialect if configured else engine.dialect.name
        ),
        "host": settings.fashion_db_host if configured else None,
        "database": settings.fashion_db_name if configured else None,
        "error": _fashion_engine_error,
    }


def get_db():
    """FastAPI dependency that yields a SQLAlchemy session and closes it on teardown."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
