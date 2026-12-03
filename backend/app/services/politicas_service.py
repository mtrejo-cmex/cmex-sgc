from sqlalchemy import text
from sqlalchemy.orm import Session
from app.core.config import settings
from app.schemas.politicas import PoliticaArchivoResponse
from app.utils.archivos import (
    CORRECCIONES_TITULO,
    clasificar_departamento,
    indexar_archivos_fisicos,
    limpiar_nombre_archivo,
)


def listar_politicas(db: Session) -> list[PoliticaArchivoResponse]:
    indice_fisico = indexar_archivos_fisicos(settings.politicas_dir)

    query = text("""
        SELECT
            ROW_NUMBER() OVER (ORDER BY Nombre, NombreArchivoFisico) AS id,
            NombreArchivoFisico,
            UniversalID,
            Nomenclatura,
            Politica,
            Nombre,
            Depto,
            Titulo,
            Form,
            Created
        FROM dbo.Cat_Politicas_Archivos
        WHERE Nombre IS NOT NULL
          AND LTRIM(RTRIM(Nombre)) <> ''
          AND Form IN ('Politica', 'Poli')
    """)
    rows = db.execute(query).mappings().all()

    archivos: list[PoliticaArchivoResponse] = []
    for row in rows:
        nombre_fisico = (row["NombreArchivoFisico"] or "").strip()
        if not nombre_fisico:
            continue

        codigo = (row["Nombre"] or row["Nomenclatura"] or "S/C").strip()
        titulo_pol = (row["Politica"] or row["Titulo"] or "Sin título").strip()
        titulo_pol = CORRECCIONES_TITULO.get(titulo_pol, titulo_pol)

        clave_fisica = nombre_fisico.lower()
        archivos.append(
            PoliticaArchivoResponse(
                id=row["id"],
                universal_id=row["UniversalID"],
                codigo=codigo,
                departamento=clasificar_departamento(codigo, row["Depto"]),
                subdireccion=codigo,
                seccion=titulo_pol,
                titulo=limpiar_nombre_archivo(nombre_fisico, codigo),
                nombre_archivo=nombre_fisico,
                url_almacenamiento=indice_fisico.get(clave_fisica, nombre_fisico),
                disponible_en_disco=clave_fisica in indice_fisico,
                fecha_creacion=str(row["Created"]) if row["Created"] else None,
            )
        )

    return archivos