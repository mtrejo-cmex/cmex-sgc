// src/components/VisorProtegido.jsx
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { sgcApi } from '../services/sgcApi';

export default function VisorProtegido({
  isOpen,
  onClose,
  documentoId,
  userRole = 'estandar',
  authToken,
}) {
  const [viewerState, setViewerState] = useState({
    docId: null,
    blobUrl: null,
    externalUrl: null,
    contentType: '',
    error: null,
  });

  const esCalidad = userRole === 'calidad';

  useEffect(() => {
    if (!isOpen) return;

    const manejarTeclado = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
        return;
      }

      if (
        !esCalidad &&
        (e.ctrlKey || e.metaKey) &&
        ['p', 's'].includes(e.key.toLowerCase())
      ) {
        e.preventDefault();
        alert(
          'Esta acción está deshabilitada por las políticas de seguridad del SGC.'
        );
      }
    };

    window.addEventListener('keydown', manejarTeclado);
    return () => window.removeEventListener('keydown', manejarTeclado);
  }, [isOpen, esCalidad, onClose]);

  useEffect(() => {
    if (!isOpen || !documentoId) return;

    const controller = new AbortController();
    let urlLocalTemporal = null;

    const descargarDocumentoSeguro = async () => {
      try {
        const resultado = await sgcApi.getDocumentoBlob(documentoId, {
          signal: controller.signal,
          token: authToken,
        });

        const esExterno = resultado.esExterno ?? resultado.es_externo;
        const externalUrl = resultado.externalUrl ?? resultado.url;

        if (!controller.signal.aborted) {
          if (esExterno && externalUrl) {
            setViewerState({
              docId: documentoId,
              blobUrl: null,
              externalUrl,
              contentType: resultado.contentType || '',
              error: null,
            });
            return;
          }

          if (!(resultado.blob instanceof Blob)) {
            throw new Error(
              'El servidor no devolvió un archivo válido ni un enlace externo.'
            );
          }

          urlLocalTemporal = URL.createObjectURL(resultado.blob);
          setViewerState({
            docId: documentoId,
            blobUrl: urlLocalTemporal,
            externalUrl: null,
            contentType: resultado.contentType || '',
            error: null,
          });
        }
      } catch (err) {
        if (err.name !== 'AbortError' && !controller.signal.aborted) {
          setViewerState({
            docId: documentoId,
            blobUrl: null,
            externalUrl: null,
            contentType: '',
            error: err.message,
          });
        }
      }
    };

    descargarDocumentoSeguro();

    return () => {
      controller.abort();
      if (urlLocalTemporal) URL.revokeObjectURL(urlLocalTemporal);
    };
  }, [isOpen, documentoId, authToken]);

  if (!isOpen || !documentoId) return null;

  const isResolvedForCurrentDoc = viewerState.docId === documentoId;
  const cargando = !isResolvedForCurrentDoc;
  const errorVisor = isResolvedForCurrentDoc ? viewerState.error : null;
  const blobUrl = isResolvedForCurrentDoc ? viewerState.blobUrl : null;
  const externalUrl = isResolvedForCurrentDoc ? viewerState.externalUrl : null;
  const contentType = isResolvedForCurrentDoc ? viewerState.contentType : '';
  const esImagen = contentType.startsWith('image/');
  const esPdf = contentType.includes('pdf');

  const urlFinal = blobUrl
    ? esPdf && !esCalidad
      ? `${blobUrl}#toolbar=0&navpanes=0`
      : blobUrl
    : null;

  return (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-50 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-[92vw] h-[90vh] flex flex-col overflow-hidden relative select-none">
        {/* Encabezado */}
        <div className="flex items-center justify-between bg-slate-900 text-white px-6 py-4">
          <div>
            <h3 className="text-sm font-bold tracking-wide text-slate-100">
              Visor de Consulta Segura SGC
            </h3>
            <p className="text-[11px] text-slate-400">
              {esCalidad
                ? 'Modo administrador de calidad activo'
                : 'Modo lectura activo: Descarga e impresión restringidas'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 bg-slate-800 hover:bg-red-600 rounded-lg text-slate-300 hover:text-white transition-colors cursor-pointer"
            title="Cerrar visor (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Zona del Contenido */}
        <div
          className="flex-1 bg-slate-100 relative overflow-hidden"
          onContextMenu={esCalidad ? undefined : (e) => e.preventDefault()}
        >
          {cargando && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-slate-500 bg-slate-50">
              Cargando documento...
            </div>
          )}

          {errorVisor && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-red-600 text-sm p-6 text-center bg-red-50/50">
              <p className="font-bold">Error de Visualización</p>
              <p className="text-xs text-slate-500 mt-2">{errorVisor}</p>
            </div>
          )}

          {externalUrl && !cargando && !errorVisor && (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-4 bg-white">
              <p className="text-sm font-semibold text-slate-800">
                Este documento está alojado en un repositorio externo (Google
                Docs / Drive).
              </p>
              <p className="text-xs text-slate-500 max-w-md">
                Por políticas de seguridad de Google, debe abrirse en una
                pestaña nueva con tu sesión corporativa.
              </p>
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-[#CC0000] hover:bg-red-700 text-white text-xs font-bold uppercase tracking-wider rounded-lg transition-colors"
              >
                Abrir Documento Externo
              </a>
            </div>
          )}

          {urlFinal &&
            !externalUrl &&
            !cargando &&
            !errorVisor &&
            (esImagen ? (
              <div className="w-full h-full flex items-center justify-center p-4 overflow-auto">
                <img
                  src={urlFinal}
                  alt="Vista previa de documento"
                  className="max-w-full max-h-full object-contain rounded shadow"
                />
              </div>
            ) : esPdf ? (
              <iframe
                src={urlFinal}
                title="Visor de documento SGC"
                className="w-full h-full border-0"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center gap-3">
                <p className="text-sm font-semibold text-slate-700">
                  Vista previa no disponible para este formato (
                  {contentType || 'archivo'}).
                </p>
                {esCalidad ? (
                  <a
                    href={urlFinal}
                    download
                    className="px-4 py-2 bg-[#CC0000] hover:bg-red-700 text-white text-xs font-bold uppercase rounded-lg transition-colors"
                  >
                    Descargar Archivo
                  </a>
                ) : (
                  <p className="text-xs text-slate-500">
                    La descarga de este formato está restringida para tu rol.
                  </p>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
