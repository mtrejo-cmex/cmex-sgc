from pydantic import BaseModel, ConfigDict


class PoliticaArchivoResponse(BaseModel):
    id: int
    universal_id: str | None = None
    codigo: str
    departamento: str
    subdireccion: str
    seccion: str
    titulo: str
    nombre_archivo: str
    url_almacenamiento: str
    disponible_en_disco: bool
    fecha_creacion: str | None = None

    model_config = ConfigDict(from_attributes=True)