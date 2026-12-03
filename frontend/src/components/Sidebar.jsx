// src/components/Sidebar.jsx
import { useState } from 'react';
import { Icons } from '../utils/icons';

const SGA_URL =
  import.meta.env.VITE_SGA_URL || 'http://192.168.3.35:8084/sga-canon/';

export default function Sidebar({ activeComponent, setActiveComponent }) {
  // Inicia cerrado por defecto
  const [sgcAbierto, setSgcAbierto] = useState(false);

  const isActive = (component) => activeComponent === component;

  const getButtonClass = (component) => `
    w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-xs
    ${
      isActive(component)
        ? 'bg-canon-red text-white shadow-lg shadow-canon-red/20 font-bold'
        : 'text-slate-600 hover:bg-slate-100'
    }
  `;

  const getSubmenuButtonClass = (component) => `
    w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all text-xs
    ${
      isActive(component)
        ? 'bg-canon-red text-white shadow-md shadow-canon-red/20 font-bold'
        : 'text-slate-600 hover:bg-slate-100 font-medium'
    }
  `;

  const handleSelectMainOption = (component) => {
    setSgcAbierto(false);
    setActiveComponent(component);
  };

  const handleToggleSGC = () => {
    setSgcAbierto((prev) => !prev);
    setActiveComponent('dashboard');
  };

  return (
    <aside className="w-72 bg-white border-r border-slate-200 text-slate-600 flex flex-col shadow-sm shrink-0">
      <div className="p-6 border-b border-slate-100">
        <img
          src={`${import.meta.env.BASE_URL}canon_logo.jpg`}
          alt="Canon"
          className="w-full mb-3 rounded-sm object-contain"
        />
        <h1 className="text-slate-900 font-bold text-base leading-tight tracking-wide">
          Plataforma Corporativa
        </h1>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1.5 overflow-y-auto">
        <p className="px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">
          Portal General
        </p>

        {/* 1. POLÍTICAS CORPORATIVAS */}
        <button
          onClick={() => handleSelectMainOption('politicas')}
          className={getButtonClass('politicas')}
        >
          <Icons.FileText className="w-4 h-4 shrink-0" />
          <span className="truncate">Políticas Corporativas</span>
        </button>

        {/* 2. SISTEMA DE GESTIÓN AMBIENTAL (APP INDEPENDIENTE EN IIS :8084) */}
        <button
          onClick={() => {
            setSgcAbierto(false);
            window.open(SGA_URL, '_blank', 'noopener,noreferrer');
          }}
          className={getButtonClass('ambiental')}
        >
          <Icons.Leaf className="w-4 h-4 shrink-0" />
          <span className="truncate flex-1 text-left">
            Sistema de Gestión Ambiental
          </span>
          <span className="text-[10px] opacity-60">↗</span>
        </button>

        {/* 3. SISTEMA DE GESTIÓN DE CALIDAD + SUBMENÚ */}
        <div className="space-y-1">
          <button
            onClick={handleToggleSGC}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl font-medium transition-all text-xs ${
              isActive('dashboard')
                ? 'bg-canon-red text-white shadow-lg shadow-canon-red/20 font-bold'
                : isActive('alta_direccion') || isActive('manual_calidad')
                  ? 'bg-slate-100 text-slate-900 font-bold'
                  : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <Icons.ShieldCheck className="w-4 h-4 shrink-0" />
              <span className="truncate">Sistema de Gestión de Calidad</span>
            </div>
            <span
              className={`text-[10px] transition-transform duration-200 shrink-0 ml-2 ${
                sgcAbierto ? 'rotate-90' : ''
              }`}
            >
              ▸
            </span>
          </button>

          {sgcAbierto && (
            <div className="ml-5 pl-3 border-l-2 border-slate-200 space-y-1 py-0.5">
              {/* SUBOPCIÓN: ALTA DIRECCIÓN */}
              <button
                onClick={() => setActiveComponent('alta_direccion')}
                className={getSubmenuButtonClass('alta_direccion')}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isActive('alta_direccion') ? 'bg-white' : 'bg-canon-red'
                  }`}
                />
                <span className="truncate">Alta Dirección</span>
              </button>

              {/* SUBOPCIÓN: MANUAL DE CALIDAD */}
              <button
                onClick={() => setActiveComponent('manual_calidad')}
                className={getSubmenuButtonClass('manual_calidad')}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    isActive('manual_calidad') ? 'bg-white' : 'bg-canon-red'
                  }`}
                />
                <span className="truncate">Manual de Calidad</span>
              </button>
            </div>
          )}
        </div>

        {/* 4. CERTIFICADOS Y NORMA */}
        <button
          onClick={() => handleSelectMainOption('certificados')}
          className={getButtonClass('certificados')}
        >
          <Icons.Award className="w-4 h-4 shrink-0" />
          <span className="truncate">Certificados y Norma</span>
        </button>

        {/* 5. MANUALES S21 */}
        <button
          onClick={() => handleSelectMainOption('manuales_s21')}
          className={getButtonClass('manuales_s21')}
        >
          <Icons.BookOpen className="w-4 h-4 shrink-0" />
          <span className="truncate">Manuales S21</span>
        </button>
      </nav>
    </aside>
  );
}
