from sqlalchemy import text
from sqlalchemy.orm import Session


def listar_documentos(
    db: Session,
    estado: str | None = None,
    limit: int = 50,
    offset: int = 0,
) -> list[dict]:
    query = text("""
        SELECT
            d.id,
            d.codigo,
            d.nombre,
            d.version_actual,
            d.estado,
            p.Codigo_Proceso,
            p.Nombre_Proceso,
            a.Codigo_Area,
            a.Nombre_Area,
            t.nombre AS tipo_documento
        FROM dbo.Documentos d
        LEFT JOIN dbo.SGC_Procesos p ON d.Id_Proceso = p.Id_Proceso
        LEFT JOIN dbo.Cat_Areas_SGC a ON d.Id_Area_SGC = a.Id_Area
        LEFT JOIN dbo.TiposDocumento t ON d.tipo_id = t.id
        WHERE (:estado IS NULL OR d.estado = :estado)
        ORDER BY d.id
        OFFSET :offset ROWS FETCH NEXT :limit ROWS ONLY
    """)
    rows = db.execute(
        query, {"estado": estado, "limit": limit, "offset": offset}
    ).mappings().all()
    return [dict(row) for row in rows]


def obtener_documento_por_id(db: Session, documento_id: int) -> dict | None:
    query = text("""
        SELECT id, codigo, nombre, version_actual, estado, url_almacenamiento
        FROM dbo.Documentos
        WHERE id = :id
    """)
    row = db.execute(query, {"id": documento_id}).mappings().first()
    return dict(row) if row else None


def listar_tipos_activos(db: Session) -> list[dict]:
    query = text("SELECT id, codigo, nombre FROM dbo.TiposDocumento WHERE activo = 1")
    rows = db.execute(query).mappings().all()
    return [dict(row) for row in rows]