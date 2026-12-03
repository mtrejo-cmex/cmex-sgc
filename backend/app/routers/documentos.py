from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import RedirectResponse
from app.core.config import settings
from app.core.dependencies import DbDep
from app.schemas.documentos import DocumentoDetalleResponse, DocumentoResponse, TipoDocumentoResponse
from app.services import documentos_service
from app.utils.archivos import servir_documento_desde_almacenamiento

router = APIRouter(tags=["Documentos"])


@router.get("/documentos", response_model=list[DocumentoResponse])
def get_documentos(
    db: DbDep,
    estado: str | None = Query(default=None, description="Ej: EN_REVISION"),
    limit: int = Query(default=50, ge=1, le=200),
    offset: int = Query(default=0, ge=0),
):
    return documentos_service.listar_documentos(db, estado=estado, limit=limit, offset=offset)


@router.get("/tipos", response_model=list[TipoDocumentoResponse])
def get_tipos(db: DbDep):
    return documentos_service.listar_tipos_activos(db)


@router.get("/documentos/{documento_id}", response_model=DocumentoDetalleResponse)
def obtener_detalle_documento(documento_id: int, db: DbDep):
    doc = documentos_service.obtener_documento_por_id(db, documento_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Documento no encontrado.")
    return doc


@router.get("/documentos/{documento_id}/visualizar")
def visualizar_documento(
    documento_id: int,
    db: DbDep,
    descargar: bool = False,
    rol: str = "estandar",
):
    doc = documentos_service.obtener_documento_por_id(db, documento_id)
    if not doc:
        raise HTTPException(status_code=404, detail="Documento no encontrado.")

    url_almacenamiento = (doc.get("url_almacenamiento") or "").strip()
    if not url_almacenamiento:
        raise HTTPException(
            status_code=404, detail="El documento no tiene ruta de almacenamiento."
        )

    if url_almacenamiento.startswith(("http://", "https://")):
        return RedirectResponse(url=url_almacenamiento)

    puede_descargar = descargar and rol == "calidad"
    return servir_documento_desde_almacenamiento(
        url_almacenamiento,
        allowed_roots=[settings.master_dir, settings.sgc_data_dir],
        descargar=puede_descargar,
    )