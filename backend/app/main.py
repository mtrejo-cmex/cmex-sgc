import logging
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from app.core.config import settings
from app.routers import certificados, documentos, health, norma, politicas, alta_direccion, manual_calidad

logger = logging.getLogger("sgc_api")

app = FastAPI(
    title=settings.app_title,
    version=settings.app_version,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["GET"],
    allow_headers=["Authorization", "Content-Type"],
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.exception("Error no controlado en %s %s", request.method, request.url.path)
    return JSONResponse(
        status_code=500,
        content={"detail": "Error interno del servidor."},
    )


app.include_router(health.router, prefix=settings.api_prefix)
app.include_router(documentos.router, prefix=settings.api_prefix)
app.include_router(politicas.router, prefix=settings.api_prefix)
app.include_router(certificados.router, prefix=settings.api_prefix)
app.include_router(norma.router, prefix=settings.api_prefix)
app.include_router(alta_direccion.router, prefix=settings.api_prefix)
app.include_router(manual_calidad.router, prefix=settings.api_prefix)