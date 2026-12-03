# backend/utils/archivos.py
from datetime import datetime
from pathlib import Path
import re
from typing import Dict, List, Optional, Union
from urllib.parse import quote
from fastapi import HTTPException
from fastapi.responses import FileResponse, RedirectResponse

MAPEO_DEPARTAMENTOS = [
    (r"^CANON", "Corporativo (CANON)"),
    (r"^AUDINT", "Auditoría Interna"),
    (r"^COMUCORP", "Comunicación Corporativa"),
    (r"^RH", "Recursos Humanos"),
    (r"^(CONT|CASHM|CREDYCOB|SERVICIOSFINANCIEROS|PLANEG)", "Finanzas, Contabilidad y Crédito"),
    (r"^COMPRAS", "Compras y Abastecimiento"),
    (r"^LEG", "Jurídico y Cumplimiento"),
    (r"^SIS", "Tecnologías de la Información (TI)"),
    (r"^(SERVGEN|DIST)", "Logística y Servicios Generales"),
    (r"^(BISG|ADMSRVBISG|SERVBISG|CONPRODBISG|VENDISBISG)", "Business to Business (BISG)"),
    (r"^(ITCG|SERITCG|SERCIG|CPITCG|LEAL|ECOM|MKTCOMM)", "Mercado de Consumo (ITCG)"),
    (r"^HEALTHCARE", "Healthcare"),
    (r"^CA-", "Canon Academy"),
]

CORRECCIONES_TITULO = {
    "omunicación continua con clientes": "Comunicación continua con clientes",
    "Pago a prooverdores y empleadosrecios y Promociones": "Pago a proveedores y empleados",
    "Trannsferncia de un Expediente al departamento Legal": "Transferencia de un Expediente al departamento Legal",
    "Precios para neocios, proyectos especiales y licitaciones": "Precios para negocios, proyectos especiales y licitaciones",
}


def clasificar_departamento(codigo_politica: str, depto_original: str) -> str:
    codigo_upper = (codigo_politica or "").strip().upper()
    for patron, nombre_depto in MAPEO_DEPARTAMENTOS:
        if re.match(patron, codigo_upper):
            return nombre_depto
    return depto_original.strip() if depto_original and depto_original.strip() else "General Corporativo"


def limpiar_nombre_archivo(nombre_fisico: str, codigo_politica: str) -> str:
    sin_prefijo = re.sub(r"^[0-9A-Fa-f]{8}_", "", nombre_fisico or "")
    if re.match(r"^ATT[A-Z0-9]{5}\.", sin_prefijo, re.IGNORECASE):
        ext = sin_prefijo.split(".")[-1]
        return f"{codigo_politica} - Documento Principal (ESP).{ext}"
    return sin_prefijo


def indexar_archivos_fisicos(base_dir: Path) -> Dict[str, str]:
    indice = {}
    if not base_dir.exists():
        base_dir.mkdir(parents=True, exist_ok=True)
        return indice

    for file_path in sorted(base_dir.rglob("*"), key=lambda p: str(p).lower()):
        if file_path.is_file() and not file_path.name.startswith("."):
            indice[file_path.name.lower()] = str(file_path.relative_to(base_dir))
    return indice


def listar_documentos_directorio(base_dir: Path, url_prefix: str) -> List[dict]:
    """Lista archivos no ocultos dentro de un directorio base con URLs de vista previa y descarga."""
    if not base_dir.exists():
        base_dir.mkdir(parents=True, exist_ok=True)
        return []

    documentos = []
    for file_path in sorted(base_dir.rglob("*"), key=lambda p: p.name.lower()):
        if not file_path.is_file() or file_path.name.startswith("."):
            continue

        relative_path = file_path.relative_to(base_dir)
        categoria = relative_path.parts[0] if len(relative_path.parts) > 1 else "General"
        stat = file_path.stat()
        fecha_mod = datetime.fromtimestamp(stat.st_mtime).isoformat()
        ruta_relativa = str(relative_path).replace("\\", "/")
        ruta_codificada = quote(ruta_relativa)

        documentos.append(
            {
                "id": ruta_relativa,
                "nombre": file_path.stem.replace("_", " ").replace("-", " "),
                "nombre_archivo": file_path.name,
                "categoria": categoria,
                "extension": file_path.suffix.lower().lstrip("."),
                "tamano_kb": max(1, round(stat.st_size / 1024)),
                "fecha_modificacion": fecha_mod,
                "url_vista_previa": f"{url_prefix}?path={ruta_codificada}",
                "url_descarga": f"{url_prefix}?path={ruta_codificada}&descargar=true",
            }
        )

    return documentos


def servir_archivo_seguro(
    base_dir: Path,
    relative_path_str: str,
    descargar: bool = False,
    buscar_en_subdirectorios: bool = True,
) -> FileResponse:
    if not relative_path_str or not relative_path_str.strip():
        raise HTTPException(status_code=400, detail="Ruta de archivo no especificada.")

    directorio_raiz = base_dir.resolve()
    archivo_path = (directorio_raiz / relative_path_str).resolve()

    if not archivo_path.is_relative_to(directorio_raiz):
        raise HTTPException(status_code=403, detail="Acceso denegado a la ruta solicitada.")

    if not archivo_path.exists() and buscar_en_subdirectorios:
        nombre_objetivo = Path(relative_path_str).name.lower()
        coincidencia = next(
            (p for p in directorio_raiz.rglob("*") if p.is_file() and p.name.lower() == nombre_objetivo),
            None,
        )
        if coincidencia:
            archivo_path = coincidencia

    if archivo_path.exists() and archivo_path.is_file():
        es_visualizable = archivo_path.suffix.lower() in {".pdf", ".jpg", ".jpeg", ".png"}
        disposicion = "attachment" if descargar or not es_visualizable else "inline"
        return FileResponse(
            path=str(archivo_path),
            filename=archivo_path.name,
            content_disposition_type=disposicion,
            headers={"Cache-Control": "no-cache"},
        )

    raise HTTPException(
        status_code=404,
        detail=f"El archivo '{Path(relative_path_str).name}' no se encontró en el servidor.",
    )


def servir_documento_desde_almacenamiento(
    url_almacenamiento: Optional[str],
    allowed_roots: List[Path],
    descargar: bool = False,
) -> Union[FileResponse, RedirectResponse]:
    """Resuelve una URL externa o ruta local confinada dentro de las carpetas SGC permitidas."""
    if not url_almacenamiento or not url_almacenamiento.strip():
        raise HTTPException(status_code=404, detail="El documento no tiene ruta de almacenamiento configurada.")

    ruta_limpia = url_almacenamiento.strip()
    if ruta_limpia.startswith(("http://", "https://")):
        return RedirectResponse(url=ruta_limpia)

    normalizada = ruta_limpia.replace("\\", "/")
    candidato = Path(normalizada)

    if candidato.is_absolute():
        resuelta = candidato.resolve()
        for root in allowed_roots:
            root_resuelta = root.resolve()
            if resuelta.is_relative_to(root_resuelta):
                relativa = str(resuelta.relative_to(root_resuelta))
                return servir_archivo_seguro(root_resuelta, relativa, descargar=descargar)
        raise HTTPException(status_code=403, detail="Acceso denegado a la ruta del documento.")

    for root in allowed_roots:
        root_resuelta = root.resolve()
        posible = (root_resuelta / normalizada.lstrip("/")).resolve()
        if posible.is_relative_to(root_resuelta) and posible.exists() and posible.is_file():
            return servir_archivo_seguro(
                root_resuelta,
                str(posible.relative_to(root_resuelta)),
                descargar=descargar,
                buscar_en_subdirectorios=False,
            )

    return servir_archivo_seguro(allowed_roots[0], normalizada.lstrip("/"), descargar=descargar)