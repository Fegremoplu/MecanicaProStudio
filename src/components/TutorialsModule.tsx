import React, { useMemo, useState } from 'react';
import {
  TUTORIALS_CATALOG,
  FEATURED_YOUTUBE_CHANNELS,
  TutorialItem,
} from '../data/tutorialsData';
import { Search, Youtube, ExternalLink, ChevronDown, ChevronUp } from 'lucide-react';

interface TutorialsModuleProps {
  initialCategory?: string;
}

export function TutorialsModule({ initialCategory }: TutorialsModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>(initialCategory || 'Todas');
  const [levelFilter, setLevelFilter] = useState<string>('Todos');
  const [expandedId, setExpandedId] = useState<string | null>(TUTORIALS_CATALOG[0].id);

  const categories = ['Todas', ...Array.from(new Set(TUTORIALS_CATALOG.map((t) => t.category)))];
  const levels = ['Todos', 'Básico', 'Intermedio', 'Avanzado'];

  const filteredTutorials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TUTORIALS_CATALOG.filter((item) => {
      const matchCat = categoryFilter === 'Todas' || item.category === categoryFilter;
      const matchLvl = levelFilter === 'Todos' || item.level === levelFilter;
      if (!matchCat || !matchLvl) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.channelName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, categoryFilter, levelFilter]);

  const directYoutubeSearchUrl = searchQuery.trim()
    ? `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${searchQuery.trim()} mecanica automotriz ingenieria tutorial`
      )}`
    : 'https://www.youtube.com/results?search_query=curso+mecanica+automotriz+e+ingenieria+mecanica';

  return (
    <div className="space-y-6">
      {/* Header & Search */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Capacitación Técnica Abierta · Guías de Taller + Enlaces Directos a YouTube
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Biblioteca de Tutoriales en YouTube
            </h2>
          </div>

          <a
            href={directYoutubeSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <Youtube className="w-4 h-4" />
            <span>Explorar en YouTube</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-8 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Buscar tutorial técnico o tema mecánico"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar tema (ej. distribución, osciloscopio, frenos ABS, termodinámica)..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
            />
          </div>
          <div className="md:col-span-4">
            <select
              aria-label="Filtrar por nivel técnico"
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {levels.map((lvl) => (
                <option key={lvl} value={lvl}>
                  Nivel: {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </section>

      {/* Tutorials Grid */}
      <section aria-label="Listado de tutoriales técnicos" className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {filteredTutorials.length === 0 ? (
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              No se encontraron tutoriales locales para "{searchQuery}". Puedes buscar directamente en YouTube:
            </p>
            <a
              href={directYoutubeSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 text-white text-sm font-medium"
            >
              <Youtube className="w-4 h-4" />
              <span>Buscar "{searchQuery}" en YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        ) : (
          filteredTutorials.map((tut: TutorialItem) => {
            const isExpanded = expandedId === tut.id;
            return (
              <article
                key={tut.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-amber-700">{tut.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tut.level}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{tut.duration}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 leading-snug">{tut.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{tut.summary}</p>
                  <p className="text-xs text-slate-500">
                    Canal sugerido:{' '}
                    <a
                      href={tut.channelUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-slate-800 hover:underline"
                    >
                      {tut.channelName}
                    </a>
                  </p>
                </div>

                {isExpanded && (
                  <div className="pt-3 border-t border-slate-200 space-y-3">
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 mb-1">
                        Herramientas e Instrumental Requerido
                      </h4>
                      <p className="text-xs text-slate-600">{tut.toolsRequired.join(' · ')}</p>
                    </div>
                    <div>
                      <h4 className="text-xs font-semibold text-slate-900 mb-1">
                        Puntos Críticos del Procedimiento
                      </h4>
                      <ol className="space-y-1 text-xs text-slate-700 list-decimal pl-4">
                        {tut.keySteps.map((st, idx) => (
                          <li key={idx}>{st}</li>
                        ))}
                      </ol>
                    </div>
                  </div>
                )}

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isExpanded ? null : tut.id)}
                    aria-expanded={isExpanded}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 py-1.5"
                  >
                    {isExpanded ? (
                      <>
                        <ChevronUp className="w-4 h-4" />
                        <span>Ocultar guía de taller</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="w-4 h-4" />
                        <span>Ver pasos y herramientas</span>
                      </>
                    )}
                  </button>

                  <a
                    href={tut.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-rose-600 text-white text-xs font-medium transition-colors whitespace-nowrap"
                  >
                    <Youtube className="w-4 h-4" />
                    <span>Ver Tutorial en YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Featured Specialist YouTube Channels */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="pb-2 border-b border-slate-200">
          <h3 className="text-base font-semibold text-slate-900">
            Canales Especializados de Ingeniería y Mecánica Automotriz en YouTube
          </h3>
          <p className="text-xs text-slate-500">
            Acceso directo a referentes técnicos verificados en español e inglés
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {FEATURED_YOUTUBE_CHANNELS.map((ch) => (
            <a
              key={ch.name}
              href={ch.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 rounded-lg border border-slate-200 hover:border-slate-900 transition-colors flex flex-col justify-between gap-2"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-bold text-slate-900 group-hover:text-amber-700 transition-colors">
                    {ch.name}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-slate-900 shrink-0" />
                </div>
                <p className="mt-1 text-xs text-slate-600">{ch.specialty}</p>
              </div>
              <span className="text-xs font-mono text-slate-500">{ch.language}</span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
