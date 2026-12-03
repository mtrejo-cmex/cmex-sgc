# app/routers/norma.py
from fastapi import APIRouter
from app.core.config import settings
from app.schemas.repositorios import NormaDocumentoResponse
from app.utils.archivos import listar_documentos_directorio, servir_archivo_seguro

router = APIRouter(prefix="/norma", tags=["Norma"])

ORDEN_NORMAS = ("9001", "19011", "31000")


def _orden_norma(item: dict) -> tuple[int, str]:
    texto = str(item.get("nombre") or item.get("id") or "").lower()
    for indice, codigo in enumerate(ORDEN_NORMAS):
        if codigo in texto:
            return (indice, texto)
    return (len(ORDEN_NORMAS), texto)


@router.get("", response_model=list[NormaDocumentoResponse])
def get_norma():
    url_base = f"{settings.api_prefix}/norma/visualizar"
    items = listar_documentos_directorio(settings.norma_dir, url_base)
    items.sort(key=_orden_norma)
    return [NormaDocumentoResponse(**item) for item in items]


@router.get("/visualizar")
def visualizar_norma(path: str, descargar: bool = False):
    return servir_archivo_seguro(settings.norma_dir, path, descargar=descargar)