from fastapi import APIRouter, HTTPException
from sqlalchemy import text
from app.core.dependencies import DbDep

router = APIRouter(tags=["Sistema"])


@router.get("/health")
def health_check(db: DbDep):
    try:
        db.execute(text("SELECT 1"))
    except Exception:
        raise HTTPException(status_code=503, detail="Base de datos no disponible.")
    return {"status": "ok"}