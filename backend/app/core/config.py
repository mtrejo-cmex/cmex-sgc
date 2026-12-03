from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parent.parent.parent


class Settings(BaseSettings):
    app_title: str = "API SGC Canon"
    app_version: str = "1.0.0"
    api_prefix: str = "/api/v1/sgc"

    jwt_secret_key: str = "cambia-esta-clave-en-produccion"
    jwt_algorithm: str = "HS256"

    sgc_data_dir: Path = (BASE_DIR.parent / "frontend" / "data" / "sgc").resolve()
    cors_origins: list[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]

    @property
    def master_dir(self) -> Path:
        return (self.sgc_data_dir / "master").resolve()

    @property
    def norma_dir(self) -> Path:
        return (self.sgc_data_dir / "norma").resolve()

    @property
    def politicas_dir(self) -> Path:
        return (self.sgc_data_dir / "politicas_canon").resolve()

    @property
    def certificados_dir(self) -> Path:
        return (self.sgc_data_dir / "certificados").resolve()

    @property
    def alta_direccion_dir(self) -> Path:
        return (self.sgc_data_dir / "alta_direccion").resolve()

    @property
    def mac_dir(self) -> Path:
        return (self.sgc_data_dir / "mac").resolve()

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
    )


settings = Settings()