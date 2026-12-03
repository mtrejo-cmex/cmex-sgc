// src/App.jsx
import { useState, useEffect, useMemo, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import DocumentTable from './components/DocumentTable';
import CatalogoMaestro from './components/CatalogoMaestro';
import { ExploradorPoliticas } from './components/ExploradorPoliticas';
import { Certificados } from './components/Certificados';
import { Norma } from './components/Norma';
import { AltaDireccion } from './components/AltaDireccion';
import { ManualCalidad } from './components/ManualCalidad';
import { sgcApi } from './services/sgcApi';
import organigramaCalidad from './assets/organigrama 1.svg';

function MainLayout() {
  const [activeComponent, setActiveComponent] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');

  const [documentos, setDocumentos] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const recargarCatalogo = useCallback(() => {
    setCargando(true);
    setErrorCarga(null);
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    const cargarDatos = async () => {
      try {
        const [docsData, tiposData] = await Promise.all([
          sgcApi.getDocumentos({ limit: 200, signal: controller.signal }),
          sgcApi.getTipos({ signal: controller.signal }).catch(() => []),
        ]);

        setDocumentos(Array.isArray(docsData) ? docsData : []);
        setCategorias(Array.isArray(tiposData) ? tiposData : []);
        setErrorCarga(null);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error al cargar documentos:', error);
          setErrorCarga('No se pudo conectar con el servidor de documentos.');
          setDocumentos([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCargando(false);
        }
      }
    };

    cargarDatos();
    return () => controller.abort();
  }, [refreshTick]);

  const abrirArchivoSeguro = useCallback((documentoOId) => {
    if (!documentoOId) return;

    const idFinal =
      typeof documentoOId === 'object'
        ? Number(documentoOId.id)
        : Number(documentoOId);

    if (!idFinal) return;

    window.open(
      sgcApi.getDocumentoUrl(idFinal),
      '_blank',
      'noopener,noreferrer'
    );
  }, []);

  const resultadosBusqueda = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const term = searchQuery.toLowerCase();
    return documentos.filter(
      (doc) =>
        (doc.nombre || '').toLowerCase().includes(term) ||
        (doc.codigo || '').toLowerCase().includes(term) ||
        (doc.nombre_area || '').toLowerCase().includes(term) ||
        (doc.nombre_proceso || '').toLowerCase().includes(term)
    );
  }, [documentos, searchQuery]);

  return (
    <div className="min-h-screen bg-neutral-100 flex font-sans subpixel-antialiased">
      <Sidebar
        activeComponent={activeComponent}
        setActiveComponent={setActiveComponent}
      />

      <main className="flex-1 flex flex-col min-w-0">
        <Topbar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />

        <div className="flex-1 p-8 max-w-7xl w-full mx-auto">
          {errorCarga && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg flex justify-between items-center">
              <span>{errorCarga}</span>
              <button
                onClick={recargarCatalogo}
                className="underline font-semibold hover:text-red-900"
              >
                Reintentar
              </button>
            </div>
          )}

          {searchQuery.trim().length > 0 ? (
            <div className="animate-in fade-in duration-300">
              <h2 className="text-xl font-bold text-neutral-900 mb-6 border-l-4 border-[#CC0000] pl-3">
                Resultados para "{searchQuery}"
              </h2>
              <div className="bg-white rounded-lg border border-neutral-200 shadow-sm p-2">
                <DocumentTable
                  documentos={resultadosBusqueda}
                  searchQuery={searchQuery}
                  onOpenDocument={abrirArchivoSeguro}
                />
              </div>
            </div>
          ) : (
            <>
              {activeComponent === 'dashboard' && (
                <div className="space-y-6">
                  <div className="border-b border-neutral-200 pb-4">
                    <h1 className="text-2xl font-black text-neutral-900 tracking-tight uppercase">
                      Portal de Información Corporativa (SGC)
                    </h1>
                    <p className="text-xs text-neutral-500 mt-1">
                      Quality Management System & CMEX Compliance Platform
                    </p>
                  </div>

                  {/* CATÁLOGO MAESTRO */}
                  <div className="w-full">
                    {cargando ? (
                      <div className="p-8 text-center bg-white rounded-xl border border-neutral-200 text-slate-400 text-xs">
                        Cargando catálogo maestro...
                      </div>
                    ) : (
                      <CatalogoMaestro
                        documentos={documentos}
                        categorias={categorias}
                        onOpenDocument={abrirArchivoSeguro}
                        onRefresh={recargarCatalogo}
                      />
                    )}
                  </div>

                  {/* SECCIÓN: COMITÉ DE CALIDAD (ORGANIGRAMA 2026) */}
                  <div className="bg-white rounded-xl border border-neutral-200 shadow-sm overflow-hidden">
                    <div className="px-6 py-4 bg-neutral-50 border-b border-neutral-200">
                      <span className="text-[10px] font-mono font-black text-[#CC0000] uppercase tracking-widest block">
                        Estructura Organizacional SGC
                      </span>
                      <h2 className="text-sm font-bold text-neutral-900 uppercase tracking-tight mt-0.5">
                        Comité de Calidad 2026
                      </h2>
                    </div>

                    <div className="p-6 flex justify-center bg-white">
                      <img
                        src={organigramaCalidad}
                        alt="Comité de Calidad - Organigrama SGC 2026"
                        className="w-full h-auto object-contain rounded-lg"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeComponent === 'alta_direccion' && <AltaDireccion />}

              {activeComponent === 'manual_calidad' && <ManualCalidad />}

              {activeComponent === 'norma' && <Norma />}

              {activeComponent === 'catalogo' && (
                <CatalogoMaestro
                  documentos={documentos}
                  categorias={categorias}
                  onOpenDocument={abrirArchivoSeguro}
                  onRefresh={recargarCatalogo}
                />
              )}

              {activeComponent === 'politicas' && <ExploradorPoliticas />}

              {activeComponent === 'certificados' && (
                <div className="space-y-8">
                  <Certificados />
                  <Norma />
                </div>
              )}

              {activeComponent === 'manuales_s21' && (
                <div className="bg-white rounded-xl border border-neutral-200 p-8 shadow-sm">
                  <h2 className="text-lg font-bold text-neutral-900 uppercase tracking-tight">
                    Manuales S21
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1">
                    Guías operativas y manuales técnicos del sistema S21.
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter basename="/cmex-sgc">
      <Routes>
        <Route path="/*" element={<MainLayout />} />
      </Routes>
    </BrowserRouter>
  );
}
