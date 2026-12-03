import React, { useEffect, useState } from 'react';
import { sgcApi } from '../services/sgcApi';

export const ManualCalidad = () => {
  const [documentos, setDocumentos] = useState([]);
  const [docActivo, setDocActivo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    async function cargarManual() {
      setLoading(true);
      setError(null);
      try {
        const data = await sgcApi.getManualCalidad({
          signal: controller.signal,
        });
        const lista = Array.isArray(data) ? data : [];
        setDocumentos(lista);
        if (lista.length > 0) {
          setDocActivo(lista[0]);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message);
        }
      } finally {
        setLoading(false);
      }
    }

    cargarManual();
    return () => controller.abort();
  }, []);

  return (
    <div className="space-y-6">
      {/* Bloque Institucional: 5.2. Política de calidad */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="border-l-4 border-red-600 p-6 md:p-8 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-red-700 bg-red-50 px-3 py-1 rounded-full">
              Sistema de Gestión de Calidad · ISO 9001
            </span>
          </div>

          <h2 className="text-xl md:text-2xl font-bold text-slate-900">
            5.2. Política de calidad
          </h2>

          <div className="space-y-3 text-slate-700 leading-relaxed text-sm md:text-base">
            <p>
              En Canon Mexicana nos comprometemos a entregar productos y
              servicios conforme a estándares de calidad global a nuestros
              clientes. Este compromiso es congruente con nuestra filosofía y
              valores corporativos.
            </p>
            <p>
              Nuestro compromiso con la calidad está fundamentado en la
              investigación y conocimiento de los mercados en que participamos,
              en la planeación, ejecución, y monitoreo continuo de nuestros
              procesos para actuar proactivamente y cumplir con las necesidades
              y expectativas de las partes interesadas.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-100">
            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-800 mb-1">
              Alcance
            </h3>
            <p className="text-sm md:text-base text-slate-700">
              La presente política es aplicable a todos los miembros de la
              organización.
            </p>
          </div>
        </div>
      </section>

      {/* Sección del Documento: MAC v19 - 251210.pdf */}
      <section className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900">
              Manual de Calidad
            </h3>
            <p className="text-sm text-slate-500">
              Documento normativo vigente del Sistema de Gestión de Calidad
            </p>
          </div>

          {docActivo && (
            <div className="flex flex-wrap items-center gap-2">
              <a
                href={sgcApi.resolveUrl(docActivo.url_vista_previa)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 text-sm font-medium text-white bg-slate-800 rounded-lg hover:bg-slate-700 transition"
              >
                Abrir en pestaña nueva
              </a>
              <a
                href={sgcApi.resolveUrl(docActivo.url_descarga)}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition"
              >
                Descargar PDF ({(docActivo.tamano_kb / 1024).toFixed(1)} MB)
              </a>
            </div>
          )}
        </div>

        {loading && (
          <div className="py-10 text-center text-sm text-slate-500">
            Cargando documento del Manual de Calidad...
          </div>
        )}

        {error && (
          <div className="p-4 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && documentos.length === 0 && (
          <div className="py-8 text-center text-sm text-slate-500">
            No se encontró el archivo del Manual de Calidad en el servidor.
          </div>
        )}

        {!loading && !error && docActivo && (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs text-slate-500 bg-slate-50 px-4 py-2.5 rounded-lg border border-slate-200">
              <span className="font-semibold text-slate-800">
                {docActivo.nombre}
              </span>
              <span>Archivo: {docActivo.nombre_archivo}</span>
            </div>

            {/* Visor PDF embebido */}
            <div className="w-full h-180 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
              <iframe
                src={`${sgcApi.resolveUrl(docActivo.url_vista_previa)}#toolbar=1`}
                title={docActivo.nombre}
                className="w-full h-full"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
