// src/components/RepositorioArchivos.jsx
import { useState, useEffect, useMemo } from 'react';
import { Icons } from '../utils/icons';

const obtenerBadgeFormato = (extension = '') => {
  const ext = extension.toLowerCase();
  if (ext === 'pdf') return 'bg-red-50 text-red-700 border-red-200';
  if (ext === 'xlsx' || ext === 'xls')
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (ext === 'docx' || ext === 'doc')
    return 'bg-blue-50 text-blue-700 border-blue-200';
  return 'bg-amber-50 text-amber-700 border-amber-200';
};

const esVisualizableEnModal = (ext = '') =>
  ['pdf', 'jpg', 'jpeg', 'png'].includes(ext.toLowerCase());

const formatearFecha = (isoString) => {
  if (!isoString) return 'Sin fecha';
  return new Date(isoString).toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
};

export function RepositorioArchivos({
  endpoint,
  eyebrow,
  titulo,
  searchPlaceholder,
  loadingText,
  errorText,
  emptyText,
  Icono,
  siempreMostrarVisualizar = false,
  badgeFijo = null,
}) {
  const [archivos, setArchivos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('TODAS');
  const [archivoActivo, setArchivoActivo] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    const cargar = async () => {
      try {
        const res = await fetch(endpoint, { signal: controller.signal });
        if (!res.ok) throw new Error(`Error HTTP ${res.status}`);
        const data = await res.json();
        setArchivos(Array.isArray(data) ? data : []);
        setError(null);
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error(`Error al cargar ${endpoint}:`, err);
          setError(errorText);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      }
    };

    cargar();
    return () => controller.abort();
  }, [endpoint, errorText]);

  const categorias = useMemo(() => {
    const unicas = new Set(archivos.map((a) => a.categoria).filter(Boolean));
    return ['TODAS', ...Array.from(unicas)];
  }, [archivos]);

  const archivosFiltrados = useMemo(() => {
    return archivos.filter((item) => {
      const coincideCategoria =
        categoriaActiva === 'TODAS' || item.categoria === categoriaActiva;
      if (!coincideCategoria) return false;

      if (!busqueda.trim()) return true;
      const term = busqueda.toLowerCase();
      return (
        (item.nombre || '').toLowerCase().includes(term) ||
        (item.nombre_archivo || '').toLowerCase().includes(term) ||
        (item.categoria || '').toLowerCase().includes(term)
      );
    });
  }, [archivos, categoriaActiva, busqueda]);

  if (cargando) {
    return (
      <div className="p-12 text-center text-xs text-neutral-400 font-medium bg-white rounded-xl border border-neutral-200">
        {loadingText}
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-xs text-red-600 font-medium bg-red-50 rounded-xl border border-red-200">
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="bg-white p-5 rounded-xl border border-neutral-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono font-black text-[#CC0000] uppercase tracking-widest block">
            {eyebrow}
          </span>
          <h1 className="text-base font-bold text-neutral-900 uppercase tracking-tight mt-0.5">
            {titulo}
          </h1>
        </div>

        <div className="relative w-full md:w-80">
          <input
            type="text"
            placeholder={searchPlaceholder}
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full bg-neutral-50 text-xs pl-8 pr-8 py-2 rounded-lg border border-neutral-200 focus:bg-white focus:outline-none focus:border-[#CC0000] transition-all"
          />
          <Icons.Search className="w-4 h-4 text-neutral-400 absolute left-2.5 top-2.5" />
          {busqueda && (
            <button
              onClick={() => setBusqueda('')}
              className="absolute right-2.5 top-2.5 text-neutral-400 hover:text-neutral-600"
            >
              <Icons.X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {categorias.length > 2 && (
        <div className="flex items-center gap-1.5 flex-wrap bg-neutral-50 px-4 py-2.5 rounded-lg border border-neutral-200">
          {categorias.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoriaActiva(cat)}
              className={`px-3 py-1 rounded text-[11px] font-bold uppercase transition-all ${
                categoriaActiva === cat
                  ? 'bg-[#CC0000] text-white'
                  : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {archivosFiltrados.length === 0 ? (
        <div className="p-10 text-center text-xs text-neutral-400 italic bg-white rounded-xl border border-neutral-200">
          {emptyText}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {archivosFiltrados.map((item) => {
            const puedeVisualizar =
              siempreMostrarVisualizar || esVisualizableEnModal(item.extension);

            return (
              <div
                key={item.id}
                className="bg-white p-5 rounded-xl border border-neutral-200 hover:border-[#CC0000] hover:shadow-sm transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="w-9 h-9 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center text-[#CC0000] shrink-0">
                      <Icono className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {item.categoria !== 'General' && (
                        <span className="text-[9px] font-mono font-bold bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded border border-neutral-200 uppercase">
                          {item.categoria}
                        </span>
                      )}
                      {badgeFijo ? (
                        <span className="text-[10px] font-mono font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded border border-emerald-200">
                          {badgeFijo}
                        </span>
                      ) : (
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border uppercase ${obtenerBadgeFormato(
                            item.extension
                          )}`}
                        >
                          {item.extension || 'ARCHIVO'}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3
                    className="text-xs font-bold text-neutral-800 uppercase tracking-tight line-clamp-2 mb-1.5"
                    title={item.nombre_archivo}
                  >
                    {item.nombre}
                  </h3>

                  <p className="text-[10px] font-mono text-neutral-400">
                    Actualizado: {formatearFecha(item.fecha_modificacion)}
                    {item.tamano_kb ? ` • ${item.tamano_kb} KB` : ''}
                  </p>
                </div>

                <div className="pt-4 mt-4 border-t border-neutral-100 flex items-center justify-between gap-2">
                  {puedeVisualizar ? (
                    <button
                      onClick={() => setArchivoActivo(item)}
                      className="flex-1 bg-[#CC0000] hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-wider py-2 px-3 rounded-lg transition-colors text-center"
                    >
                      Visualizar
                    </button>
                  ) : (
                    <a
                      href={item.url_descarga}
                      download={item.nombre_archivo}
                      className="flex-1 bg-[#CC0000] hover:bg-red-700 text-white text-[11px] font-bold uppercase tracking-wider py-2 px-3 rounded-lg transition-colors text-center"
                    >
                      Descargar
                    </a>
                  )}

                  {puedeVisualizar && (
                    <a
                      href={item.url_descarga}
                      download={item.nombre_archivo}
                      className="px-3 py-2 rounded-lg border border-neutral-200 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50 text-[11px] font-bold uppercase transition-colors"
                      title="Descargar archivo"
                    >
                      Descargar
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {archivoActivo && (
        <div className="fixed inset-0 z-50 bg-neutral-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-4xl h-[85vh] rounded-2xl border border-neutral-200 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between gap-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <Icono className="w-4 h-4 text-[#CC0000] shrink-0" />
                <h2 className="text-xs font-bold text-neutral-800 uppercase truncate">
                  {archivoActivo.nombre}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={archivoActivo.url_descarga}
                  download={archivoActivo.nombre_archivo}
                  className="px-3 py-1.5 rounded-lg bg-white border border-neutral-200 text-[11px] font-bold text-neutral-700 hover:border-[#CC0000] hover:text-[#CC0000] transition-colors"
                >
                  Descargar
                </a>
                <button
                  onClick={() => setArchivoActivo(null)}
                  className="p-1.5 rounded-lg text-neutral-500 hover:bg-neutral-200 hover:text-neutral-800 transition-colors"
                  title="Cerrar visor"
                >
                  <Icons.X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 bg-neutral-100">
              <iframe
                src={archivoActivo.url_vista_previa}
                title={archivoActivo.nombre}
                className="w-full h-full border-0"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
