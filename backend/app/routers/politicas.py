from fastapi import APIRouter
from app.core.config import settings
from app.core.dependencies import DbDep
from app.schemas.politicas import PoliticaArchivoResponse
from app.services import politicas_service
from app.utils.archivos import servir_archivo_seguro

router = APIRouter(prefix="/politicas", tags=["Políticas"])


@router.get("", response_model=list[PoliticaArchivoResponse])
def get_politicas(db: DbDep):
    return politicas_service.listar_politicas(db)


@router.get("/visualizar")
def visualizar_politica_local(path: str, descargar: bool = False):
    return servir_archivo_seguro(settings.politicas_dir, path, descargar=descargar)