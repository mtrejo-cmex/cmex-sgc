# app/routers/alta_direccion.py
from fastapi import APIRouter
from app.core.config import settings
from app.utils.archivos import listar_documentos_directorio, servir_archivo_seguro

router = APIRouter(prefix="/alta-direccion", tags=["Alta Dirección"])


@router.get("")
def get_alta_direccion():
    url_base = f"{settings.api_prefix}/alta-direccion/visualizar"
    return listar_documentos_directorio(settings.alta_direccion_dir, url_base)


@router.get("/visualizar")
def visualizar_alta_direccion(path: str, descargar: bool = False):
    return servir_archivo_seguro(
        settings.alta_direccion_dir, path, descargar=descargar
    )