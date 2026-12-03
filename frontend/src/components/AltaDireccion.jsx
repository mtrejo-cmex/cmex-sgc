// src/components/AltaDireccion.jsx
import { useEffect, useMemo, useState } from 'react';
import { Icons } from '../utils/icons';
import { sgcApi } from '../services/sgcApi';

const API_URL = import.meta.env.VITE_API_URL || '';

const resolverUrl = (url) => {
  if (!url) return '#';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  return `${API_URL}${url}`;
};

const formatearTamano = (kb) => {
  if (kb == null) return '';
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`;
  return `${kb} KB`;
};

const badgePorExtension = (ext = '') => {
  switch (ext.toUpperCase()) {
    case 'PDF':
      return 'bg-red-50 text-red-700 border-red-200';
    case 'DOCX':
    case 'DOC':
      return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'PPTX':
    case 'PPT':
      return 'bg-amber-50 text-amber-700 border-amber-200';
    case 'MP4':
      return 'bg-purple-50 text-purple-700 border-purple-200';
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200';
  }
};

export const AltaDireccion = () => {
  const [documentos, setDocumentos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [anioActivo, setAnioActivo] = useState('TODOS');

  useEffect(() => {
    const controller = new AbortController();

    const cargarDocumentos = async () => {
      try {
        const data = await sgcApi.getAltaDireccion({
          signal: controller.signal,
        });
        setDocumentos(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error al cargar Alta Dirección:', err);
          setError(
            err.message ||
              'No se pudieron cargar los documentos de Alta Dirección.'
          );
        }
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    };

    cargarDocumentos();
    return () => controller.abort();
  }, []);

  // Construye estructura: { "2025": { "Documentos Generales": [...] }, "2024": { "Reporte de Auditoria": [...] } }
  const estructura = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    const arbol = {};

    documentos.forEach((doc) => {
      const ruta = (doc.id || '').replace(/\\/g, '/').replace(/^\/+/, '');
      const segmentos = ruta.split('/').filter(Boolean);

      const anio =
        doc.categoria || (segmentos.length > 1 ? segmentos[0] : 'General');
      const carpeta =
        segmentos.length > 2
          ? segmentos.slice(1, -1).join(' / ')
          : 'Documentos Generales';

      const titulo = doc.nombre || doc.nombre_archivo || 'Documento';
      const extension = (doc.extension || 'ARCHIVO').toUpperCase();

      if (termino) {
        const coincide =
          titulo.toLowerCase().includes(termino) ||
          (doc.nombre_archivo || '').toLowerCase().includes(termino) ||
          anio.toLowerCase().includes(termino) ||
          carpeta.toLowerCase().includes(termino) ||
          extension.toLowerCase().includes(termino);
        if (!coincide) return;
      }

      if (!arbol[anio]) arbol[anio] = {};
      if (!arbol[anio][carpeta]) arbol[anio][carpeta] = [];

      arbol[anio][carpeta].push({
        ...doc,
        titulo,
        extension,
        tamanoTexto: formatearTamano(doc.tamano_kb),
        urlVer: resolverUrl(doc.url_vista_previa),
        urlDescargar: resolverUrl(doc.url_descarga),
      });
    });

    return arbol;
  }, [documentos, busqueda]);

  const aniosDisponibles = useMemo(
    () => Object.keys(estructura).sort((a, b) => b.localeCompare(a)),
    [estructura]
  );

  const aniosVisibles =
    anioActivo === 'TODOS'
      ? aniosDisponibles
      : aniosDisponibles.filter((a) => a === anioActivo);

  return (
    <div className="space-y-6">
      {/* Encabezado */}
      <div className="bg-white rounded-xl border border-neutral-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-red-50 text-[#CC0000] rounded-lg">
            <Icons.ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono font-black text-[#CC0000] uppercase tracking-widest block">
              Sistema de Gestión de Calidad
            </span>
            <h2 className="text-lg font-bold text-neutral-900 uppercase tracking-tight">
              Alta Dirección
            </h2>
            <p className="text-xs text-neutral-500 mt-0.5">
              Revisiones por la dirección, reportes de auditoría y bitácoras por
              año.
            </p>
          </div>
        </div>

        <input
          type="text"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          placeholder="Buscar por año, carpeta o archivo..."
          className="w-full md:w-72 px-3.5 py-2 text-xs border border-neutral-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#CC0000]/20 focus:border-[#CC0000]"
        />
      </div>

      {/* Pestañas de Años */}
      {!cargando && !error && aniosDisponibles.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setAnioActivo('TODOS')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              anioActivo === 'TODOS'
                ? 'bg-[#CC0000] text-white shadow-sm'
                : 'bg-white text-slate-600 border border-neutral-200 hover:bg-neutral-50'
            }`}
          >
            Todos ({documentos.length})
          </button>
          {aniosDisponibles.map((anio) => {
            const totalAnio = Object.values(estructura[anio]).reduce(
              (acc, arr) => acc + arr.length,
              0
            );
            return (
              <button
                key={anio}
                onClick={() => setAnioActivo(anio)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                  anioActivo === anio
                    ? 'bg-[#CC0000] text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-neutral-200 hover:bg-neutral-50'
                }`}
              >
                {anio} ({totalAnio})
              </button>
            );
          })}
        </div>
      )}

      {/* Estados */}
      {cargando && (
        <div className="p-8 text-center bg-white rounded-xl border border-neutral-200 text-xs text-slate-400">
          Cargando estructura de Alta Dirección...
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
          {error}
        </div>
      )}

      {!cargando && !error && aniosVisibles.length === 0 && (
        <div className="p-8 text-center bg-white rounded-xl border border-neutral-200 text-xs text-slate-500">
          No se encontraron documentos que coincidan con la búsqueda.
        </div>
      )}

      {/* Árbol por Año y Subcarpeta */}
      {!cargando &&
        !error &&
        aniosVisibles.map((anio) => (
          <section
            key={anio}
            className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden"
          >
            <div className="px-6 py-3.5 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="text-sm font-black text-neutral-900 tracking-wide">
                AÑO {anio}
              </h3>
              <span className="text-[11px] font-medium text-neutral-500">
                {Object.keys(estructura[anio]).length}{' '}
                {Object.keys(estructura[anio]).length === 1
                  ? 'sección'
                  : 'secciones'}
              </span>
            </div>

            <div className="divide-y divide-neutral-100">
              {Object.entries(estructura[anio])
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([carpeta, archivos]) => (
                  <div key={carpeta} className="p-5 space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#CC0000]" />
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                        {carpeta}
                      </h4>
                      <span className="text-[10px] text-slate-400 font-mono">
                        ({archivos.length})
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-2 pl-4">
                      {archivos.map((archivo) => (
                        <div
                          key={archivo.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-lg border border-neutral-200/80 hover:border-neutral-300 hover:bg-neutral-50/70 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              className={`px-2 py-0.5 text-[10px] font-bold rounded border shrink-0 ${badgePorExtension(
                                archivo.extension
                              )}`}
                            >
                              {archivo.extension}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-slate-700 truncate">
                                {archivo.titulo}
                              </p>
                              {archivo.tamanoTexto && (
                                <p className="text-[10px] text-slate-400 font-mono">
                                  {archivo.tamanoTexto}
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {['PDF', 'MP4'].includes(archivo.extension) && (
                              <a
                                href={archivo.urlVer}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 text-[11px] font-bold text-white bg-[#CC0000] hover:bg-red-700 rounded-md transition-colors"
                              >
                                Visualizar
                              </a>
                            )}
                            <a
                              href={archivo.urlDescargar}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-3 py-1.5 text-[11px] font-semibold text-slate-700 bg-white border border-neutral-200 hover:bg-neutral-100 rounded-md transition-colors"
                            >
                              Descargar
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </section>
        ))}
    </div>
  );
};

export default AltaDireccion;
