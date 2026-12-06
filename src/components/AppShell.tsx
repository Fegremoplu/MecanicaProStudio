import React, { useState } from 'react';
import {
  Activity,
  Cog,
  Cpu,
  Wrench,
  Youtube,
  BookOpen,
  Bot,
  Menu,
  X,
} from 'lucide-react';

export type ModuleId =
  | 'motor'
  | 'transmision'
  | 'diagnostico'
  | 'agente'
  | 'especificaciones'
  | 'biblioteca'
  | 'tutoriales';

interface NavItem {
  id: ModuleId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'motor', label: 'Motores y Dinamómetro', shortLabel: 'Motores', icon: Activity },
  { id: 'transmision', label: 'Transmisión y Frenado', shortLabel: 'Transmisión', icon: Cog },
  { id: 'diagnostico', label: 'Diagnóstico OBD-II', shortLabel: 'OBD-II', icon: Cpu },
  { id: 'agente', label: 'Agente IA Mecánico', shortLabel: 'Agente IA', icon: Bot },
  { id: 'especificaciones', label: 'Pares de Apriete y Fluidos', shortLabel: 'Torques', icon: Wrench },
  { id: 'biblioteca', label: 'Libros y Textos', shortLabel: 'Libros', icon: BookOpen },
  { id: 'tutoriales', label: 'Tutoriales YouTube', shortLabel: 'YouTube', icon: Youtube },
];

interface AppShellProps {
  activeModule: ModuleId;
  onSelectModule: (id: ModuleId) => void;
  children: React.ReactNode;
}

export function AppShell({
  activeModule,
  onSelectModule,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [iconError, setIconError] = useState(false);

  const currentNav = NAV_ITEMS.find((item) => item.id === activeModule) ?? NAV_ITEMS[0];

  const handleSelect = (id: ModuleId) => {
    onSelectModule(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:flex-col lg:w-64 lg:shrink-0 bg-white border-r border-slate-200 sticky top-0 h-screen">
        <div className="h-16 px-5 flex items-center border-b border-slate-200">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleSelect('motor');
            }}
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            {!iconError && (
              <img
                src="/src/assets/images/mecanicapro_app_icon_1796523762741.jpg"
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                onError={() => setIconError(true)}
                className="w-7 h-7 rounded-md object-cover border border-slate-200 shrink-0"
              />
            )}
            <span>MecánicaPro Studio</span>
          </a>
        </div>

        <nav aria-label="Módulos de ingeniería" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === activeModule;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600 ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <p className="font-medium text-slate-700">Acceso Público Multiplataforma</p>
          <p>Ingeniería Mecánica · Mecánica Automotriz · Libros y YouTube</p>
        </div>
      </aside>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col border-r border-slate-200 z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-slate-200">
              <span className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
                {!iconError && (
                  <img
                    src="/src/assets/images/mecanicapro_app_icon_1796523762741.jpg"
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    onError={() => setIconError(true)}
                    className="w-7 h-7 rounded-md object-cover border border-slate-200 shrink-0"
                  />
                )}
                <span>MecánicaPro Studio</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Cerrar menú de navegación"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Navegación móvil" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = item.id === activeModule;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full flex items-center gap-3 px-3 min-h-[44px] rounded-lg text-sm font-medium transition-colors text-left ${
                      isActive
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-amber-400' : 'text-slate-500'}`} />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: 3 clean zones, single line, zero clutter */}
        <header className="no-print sticky top-0 z-30 h-16 bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú de módulos"
              className="lg:hidden min-w-[44px] min-h-[44px] -ml-2 flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-100 shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <h1 className="text-sm sm:text-base font-semibold text-slate-900 truncate">
              <span className="sm:hidden">{currentNav.shortLabel}</span>
              <span className="hidden sm:inline">{currentNav.label}</span>
            </h1>
          </div>

          <nav aria-label="Accesos rápidos" className="hidden xl:flex items-center gap-6 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => handleSelect('motor')}
              className={`whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors ${activeModule === 'motor' ? 'text-slate-900 underline underline-offset-4' : ''}`}
            >
              Dinamómetro
            </button>
            <button
              type="button"
              onClick={() => handleSelect('transmision')}
              className={`whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors ${activeModule === 'transmision' ? 'text-slate-900 underline underline-offset-4' : ''}`}
            >
              Transmisión
            </button>
            <button
              type="button"
              onClick={() => handleSelect('diagnostico')}
              className={`whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors ${activeModule === 'diagnostico' ? 'text-slate-900 underline underline-offset-4' : ''}`}
            >
              Escáner OBD-II
            </button>
            <button
              type="button"
              onClick={() => handleSelect('agente')}
              className={`whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors ${activeModule === 'agente' ? 'text-slate-900 underline underline-offset-4' : ''}`}
            >
              Agente IA
            </button>
            <button
              type="button"
              onClick={() => handleSelect('biblioteca')}
              className={`whitespace-nowrap shrink-0 hover:text-slate-900 transition-colors ${activeModule === 'biblioteca' ? 'text-slate-900 underline underline-offset-4' : ''}`}
            >
              Libros
            </button>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => handleSelect('tutoriales')}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
            >
              <Youtube className="w-4 h-4 shrink-0" />
              <span>Tutoriales</span>
            </button>
          </div>
        </header>

        <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
