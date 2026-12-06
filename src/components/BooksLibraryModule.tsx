import React, { useMemo, useState } from 'react';
import {
  ENGINEERING_BOOKS,
  EngineeringBook,
  filterEngineeringBooks,
} from '../data/booksData';
import { ModuleId } from './AppShell';
import { BookOpen, Search, ExternalLink, ArrowRight, ChevronDown, ChevronUp } from 'lucide-react';

interface BooksLibraryModuleProps {
  onSelectModule: (moduleId: ModuleId) => void;
}

export function BooksLibraryModule({ onSelectModule }: BooksLibraryModuleProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('Todas');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    'heywood-ice': true,
    'bosch-handbook': true,
  });

  const categories = [
    'Todas',
    ...Array.from(new Set(ENGINEERING_BOOKS.map((b) => b.category))),
  ];

  const filteredBooks = useMemo(
    () => filterEngineeringBooks(ENGINEERING_BOOKS, searchQuery, categoryFilter),
    [searchQuery, categoryFilter]
  );

  const toggleExpanded = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Header & Search Controls */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Bibliografía Científica y Manuales de Autores con Trayectoria Internacional
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              Libros, Textos Técnicos y Referencias de Ingeniería
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-3xl leading-relaxed">
              Consulta textos técnicos aplicados, ecuaciones fundamentales y enlaces oficiales de obras
              de referencia en termodinámica, diseño de máquinas, dinámica vehicular, diagnosis
              electrónica y mecánica automotriz.
            </p>
          </div>

          <a
            href="https://ocw.mit.edu/search/?q=mechanical+engineering"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
          >
            <BookOpen className="w-4 h-4 text-amber-400" />
            <span>MIT OpenCourseWare</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Buscar libro, autor o concepto técnico"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por autor, libro o tema (ej. Heywood, Shigley, Arias-Paz, Bosch, CAN, BMEP)..."
            className="w-full pl-9 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
          />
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

      {/* Books Grid */}
      <section aria-label="Catálogo de libros y textos técnicos" className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {filteredBooks.length === 0 ? (
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              No se encontraron libros que coincidan con "{searchQuery}".
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCategoryFilter('Todas');
              }}
              className="px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium"
            >
              Mostrar todos los libros
            </button>
          </div>
        ) : (
          filteredBooks.map((book: EngineeringBook) => {
            const isExpanded = Boolean(expandedIds[book.id]);
            return (
              <article
                key={book.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-amber-700">{book.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{book.language}</span>
                    <span aria-hidden="true">·</span>
                    <span>{book.publisherAndEdition}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{book.year}</span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    {book.title}
                  </h3>

                  <div className="text-xs text-slate-700 space-y-0.5">
                    <p className="font-semibold text-slate-900">{book.authors}</p>
                    <p className="text-slate-500">{book.authorCredentials}</p>
                  </div>

                  <p className="text-sm text-slate-600 leading-relaxed pt-1">{book.summary}</p>
                </div>

                {/* Expandable Technical Text Excerpt */}
                <div className="pt-3 border-t border-slate-200 space-y-3">
                  <button
                    type="button"
                    onClick={() => toggleExpanded(book.id)}
                    aria-expanded={isExpanded}
                    className="w-full flex items-center justify-between gap-2 text-left text-xs font-semibold text-slate-900 hover:text-amber-700 transition-colors"
                  >
                    <span>{book.technicalExcerptTitle}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-4 h-4 shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 shrink-0" />
                    )}
                  </button>

                  {isExpanded && (
                    <div className="space-y-3">
                      {book.technicalExcerpt.map((paragraph, idx) => (
                        <p key={idx} className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {paragraph}
                        </p>
                      ))}
                      <div className="p-3 rounded-lg bg-slate-950 text-amber-300 font-mono text-xs tabular-nums overflow-x-auto">
                        {book.keyFormulaOrRule}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions: Open related calculator + External book links */}
                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectModule(book.relatedModule)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 hover:text-amber-800 whitespace-nowrap"
                  >
                    <span>{book.relatedModuleLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={book.secondaryRefUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 hover:border-slate-900 text-slate-700 hover:text-slate-900 text-xs font-medium transition-colors whitespace-nowrap"
                    >
                      <span>{book.secondaryRefLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <a
                      href={book.primaryBookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-amber-600 text-white text-xs font-medium transition-colors whitespace-nowrap"
                    >
                      <span>{book.primaryBookLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })
        )}
      </section>
    </div>
  );
}
