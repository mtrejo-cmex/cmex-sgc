from datetime import datetime
from typing import List
from urllib.parse import quote
from fastapi import APIRouter, Query
from pydantic import BaseModel
from app.core.config import settings
from app.utils.archivos import servir_archivo_seguro

router = APIRouter(prefix="/manual-calidad", tags=["Manual de Calidad"])


class DocumentoManualResponse(BaseModel):
    id: str
    nombre: str
    nombre_archivo: str
    categoria: str
    extension: str
    tamano_kb: int
    fecha_modificacion: str
    url_vista_previa: str
    url_descarga: str


@router.get("", response_model=List[DocumentoManualResponse])
def listar_manual_calidad():
    manual_dir = settings.mac_dir
    if not manual_dir.exists():
        return []

    resultado = []
    for archivo in sorted(manual_dir.iterdir()):
        if not archivo.is_file() or archivo.suffix.lower() != ".pdf":
            continue

        stat = archivo.stat()
        path_encoded = quote(archivo.name)
        base_vis = f"{settings.api_prefix}/manual-calidad/visualizar?path={path_encoded}"

        resultado.append(
            DocumentoManualResponse(
                id=archivo.name,
                nombre=archivo.stem,
                nombre_archivo=archivo.name,
                categoria="Manual de Calidad",
                extension=archivo.suffix.lstrip(".").lower(),
                tamano_kb=round(stat.st_size / 1024),
                fecha_modificacion=datetime.fromtimestamp(stat.st_mtime).isoformat(),
                url_vista_previa=base_vis,
                url_descarga=f"{base_vis}&descargar=true",
            )
        )

    return resultado


@router.get("/visualizar")
def visualizar_manual_calidad(
    path: str = Query(..., description="Nombre del archivo PDF dentro de sgc/mac"),
    descargar: bool = Query(False),
):
    return servir_archivo_seguro(
        base_dir=settings.mac_dir,
        relative_path_str=path,
        descargar=descargar,
    )