from pydantic import BaseModel, ConfigDict, Field


class TipoDocumentoResponse(BaseModel):
    id: int
    codigo: str | None = None
    nombre: str

    model_config = ConfigDict(from_attributes=True)


class DocumentoBase(BaseModel):
    id: int
    codigo: str | None = None
    nombre: str
    version_actual: int | str | None = None
    estado: str | None = None

    model_config = ConfigDict(from_attributes=True, populate_by_name=True)


class DocumentoResponse(DocumentoBase):
    codigo_proceso: str | None = Field(default=None, validation_alias="Codigo_Proceso")
    nombre_proceso: str | None = Field(default=None, validation_alias="Nombre_Proceso")
    codigo_area: str | None = Field(default=None, validation_alias="Codigo_Area")
    nombre_area: str | None = Field(default=None, validation_alias="Nombre_Area")
    tipo_documento: str | None = None


class DocumentoDetalleResponse(DocumentoBase):
    """
    Al no incluir 'url_almacenamiento', FastAPI filtra automáticamente
    ese campo antes de enviar la respuesta al cliente, aunque el servicio
    lo consulte para uso interno en /visualizar.
    """
    pass