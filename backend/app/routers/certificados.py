# app/routers/certificados.py
from fastapi import APIRouter
from app.core.config import settings
from app.schemas.repositorios import CertificadoResponse
from app.utils.archivos import listar_documentos_directorio, servir_archivo_seguro

router = APIRouter(prefix="/certificados", tags=["Certificados"])


@router.get("", response_model=list[CertificadoResponse])
def get_certificados():
    url_base = f"{settings.api_prefix}/certificados/visualizar"
    items = listar_documentos_directorio(settings.certificados_dir, url_base)
    return [CertificadoResponse(**item) for item in items]


@router.get("/visualizar")
def visualizar_certificado(path: str, descargar: bool = False):
    return servir_archivo_seguro(settings.certificados_dir, path, descargar=descargar)