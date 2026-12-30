"""Application settings via Pydantic-Settings (reads from .env automatically)."""
from pathlib import Path

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    secret_key: str = "dev-only-change-me"
    debug: bool = False
    database_url_override: str | None = None
    mysql_database: str = "zenve_bi"
    mysql_user: str = "zenve"
    mysql_password: str = "zenve_password"
    mysql_host: str = "127.0.0.1"
    mysql_port: int = 3306

    # Optional dedicated connection for the Zenve Fashion Django database.
    # Use a read-only DB user in production. Leave unset to inspect the primary DB.
    fashion_database_url_override: str | None = None
    fashion_db_dialect: str = "mysql"  # "mysql" or "postgresql"
    fashion_db_host: str | None = None
    fashion_db_port: int = 3306
    fashion_db_user: str | None = None
    fashion_db_password: str | None = None
    fashion_db_name: str | None = None

    # Where the compiled frontend lives (used when running standalone).
    # Default: two levels up from backend/ → zenve-bi/frontend
    frontend_dir: Path = Path(__file__).resolve().parents[3] / "frontend"

    @property
    def database_url(self) -> str:
        if self.database_url_override:
            return self.database_url_override
        return (
            f"mysql+pymysql://{self.mysql_user}:{self.mysql_password}"
            f"@{self.mysql_host}:{self.mysql_port}/{self.mysql_database}"
        )

    @property
    def fashion_database_url(self) -> str | None:
        if self.fashion_database_url_override:
            return self.fashion_database_url_override
        if self.fashion_db_host and self.fashion_db_name and self.fashion_db_user:
            driver = "postgresql+psycopg2" if "postg" in self.fashion_db_dialect.lower() else "mysql+pymysql"
            pwd = self.fashion_db_password or ""
            return (
                f"{driver}://{self.fashion_db_user}:{pwd}"
                f"@{self.fashion_db_host}:{self.fashion_db_port}/{self.fashion_db_name}"
            )
        return None

    model_config = {"env_file": ".env", "extra": "ignore"}


settings = Settings()
