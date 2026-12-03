from pydantic import BaseModel, ConfigDict
from typing import Optional, List


class ArchivoRepositorioBase(BaseModel):
    nombre: str
    ruta_relativa: str
    url_visualizacion: str
    extension: str | None = None
    tamano_bytes: int | None = None

    model_config = ConfigDict(from_attributes=True)


class CertificadoBase(BaseModel):
    nombre: str
    nombre_archivo: str
    categoria: str
    extension: str
    tamano_kb: Optional[int] = None


class CertificadoResponse(CertificadoBase):
    id: str
    fecha_modificacion: Optional[str] = None
    url_vista_previa: str
    url_descarga: str

class NormaDocumentoBase(BaseModel):
    nombre: str
    nombre_archivo: str
    categoria: str
    extension: str
    tamano_kb: Optional[int] = None


class NormaDocumentoResponse(NormaDocumentoBase):
    id: str
    fecha_modificacion: Optional[str] = None
    url_vista_previa: str
    url_descarga: str

    model_config = ConfigDict(from_attributes=True)