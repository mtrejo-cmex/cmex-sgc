import os
from pathlib import Path
import urllib.parse
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
from dotenv import load_dotenv

# Cargar variables explícitamente desde backend/.env sin depender del cwd
load_dotenv(Path(__file__).resolve().parent / ".env")

_REQUIRED_ENV_VARS = ("DB_SERVER", "DB_NAME", "DB_USER", "DB_PASSWORD", "DB_DRIVER")
_missing = [var for var in _REQUIRED_ENV_VARS if not os.getenv(var)]
if _missing:
    raise RuntimeError(
        f"Faltan variables de entorno requeridas para la base de datos: {', '.join(_missing)}"
    )

server = os.getenv("DB_SERVER")
database = os.getenv("DB_NAME")
user = os.getenv("DB_USER")
password = os.getenv("DB_PASSWORD")
driver = os.getenv("DB_DRIVER")

# Codificación segura para la cadena de conexión (especialmente importante para caracteres especiales en passwords)
params = urllib.parse.quote_plus(
    f"DRIVER={{{driver}}};"
    f"SERVER={server};"
    f"DATABASE={database};"
    f"UID={user};"
    f"PWD={password};"
    "TrustServerCertificate=yes;"
)

DATABASE_URL = f"mssql+pyodbc:///?odbc_connect={params}"

# Crear motor y sesión con pool_pre_ping para evitar conexiones caídas en SQL Server
engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()