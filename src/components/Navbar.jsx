import React from 'react';
import {
  CalendarCheck2,
  FileSpreadsheet,
  LayoutDashboard,
  Moon,
  Palette,
  Presentation,
  Printer,
  Sparkles,
  Sun,
} from 'lucide-react';
import brumLogo from '../assets/brum-logo.png';

export const TABS = [
  { id: 'visual', label: 'Informe Visual', icon: LayoutDashboard, color: 'text-cyan-400' },
  { id: 'details', label: 'Detalle y Tablas', icon: FileSpreadsheet, color: 'text-amber-400' },
];

export const THEME_PRESETS = [
  {
    id: 'brum',
    label: 'Brum Morado',
    accent: '#662B81',
    headerBg: 'linear-gradient(135deg, #662B81 0%, #43195a 100%)',
    lightBg: 'bg-[#F7F4F9]',
    darkBg: 'dark:bg-[#100917]',
  },
  {
    id: 'indigo',
    label: 'SaaS Índigo',
    accent: '#6366f1',
    headerBg: 'linear-gradient(135deg, #43195a 0%, #312e81 100%)',
    lightBg: 'bg-slate-50',
    darkBg: 'dark:bg-[#090d16]',
  },
  {
    id: 'neon',
    label: 'Sala Neón',
    accent: '#06b6d4',
    headerBg: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)',
    lightBg: 'bg-cyan-50/30',
    darkBg: 'dark:bg-[#050814]',
  },
  {
    id: 'arena',
    label: 'Editorial Arena',
    accent: '#d97706',
    headerBg: 'linear-gradient(135deg, #5b2178 0%, #7c2d12 100%)',
    lightBg: 'bg-[#faf7f2]',
    darkBg: 'dark:bg-[#12100e]',
  },
];

export default function Navbar({
  activeTab,
  setActiveTab,
  dark,
  setDark,
  themePreset = 'brum',
  setThemePreset,
  presentationMode,
  setPresentationMode,
  onOpenAi,
  cutLabel = '26 dic 2026',
}) {
  const activePreset = THEME_PRESETS.find((t) => t.id === themePreset) || THEME_PRESETS[0];

  const cycleTheme = () => {
    if (!setThemePreset) return;
    const idx = THEME_PRESETS.findIndex((t) => t.id === themePreset);
    const next = THEME_PRESETS[(idx + 1) % THEME_PRESETS.length];
    setThemePreset(next.id);
    if (next.id === 'neon') setDark(true);
    if (next.id === 'arena' || next.id === 'brum') setDark(false);
  };

  return (
    <header
      className="border-b-2 border-[#0092A4] text-white shadow-lg shadow-purple-950/15 backdrop-blur-xl"
      style={{ background: activePreset.headerBg }}
    >
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2.5 px-4 py-2.5 sm:px-6 lg:flex-nowrap">
        {/* Large Official BRUM Logo */}
        <div className="flex shrink-0 items-center gap-3">
          <img
            src={brumLogo}
            alt="Brum · Comunicación política y digital"
            className="h-10 w-auto shrink-0 object-contain sm:h-12"
          />
          <div className="hidden h-8 w-px bg-white/20 xl:block" />
          <div className="hidden xl:block">
            <h1 className="font-display text-[14px] font-bold leading-tight tracking-tight text-white">
              Escucha Digital · Guatemala
            </h1>
            <p className="text-[11px] font-medium text-purple-100/85">
              Narcopolítica y Restricciones de Visas
            </p>
          </div>
        </div>

        {/* Center Tabs — Siero rounded-full dark pill bar with vivid distinct colored icons */}
        <nav
          aria-label="Secciones principales"
          className="no-print order-3 flex w-full items-center gap-1 overflow-x-auto rounded-full bg-[#1C0B28]/75 p-1.5 shadow-inner backdrop-blur-md lg:order-2 lg:w-auto lg:shrink-0"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 font-display text-xs font-bold transition-all sm:text-[13px] ${
                  active
                    ? 'bg-gradient-to-r from-[#00B4D8] to-[#0092A4] text-white shadow-md shadow-cyan-500/25'
                    : 'text-slate-100/90 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : tab.color}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls — Palette + Corte + PDF + Presentación + Dark/Light */}
        <div className="order-2 flex shrink-0 items-center gap-1.5 lg:order-3">
          {!presentationMode && onOpenAi && (
            <button
              type="button"
              onClick={onOpenAi}
              aria-label="Abrir BRUM AI"
              title="Abrir asistente estratégico BRUM AI (Infografías, PDF y análisis en vivo)"
              className="no-print inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#008991] to-[#00B4D8] px-3 text-xs font-extrabold text-white shadow-md shadow-cyan-950/30 ring-1 ring-white/30 transition hover:scale-[1.03] cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#F2BB39]" />
              <span>BRUM AI</span>
            </button>
          )}

          {!presentationMode && setThemePreset && (
            <button
              type="button"
              onClick={cycleTheme}
              className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-white/20"
              title={`Estilo visual: ${activePreset.label} (clic para cambiar paleta)`}
              aria-label={`Cambiar paleta de colores (actual: ${activePreset.label})`}
            >
              <Palette className="h-4 w-4 text-[#FFC000]" />
            </button>
          )}

          {!presentationMode && (
            <span
              className="hidden h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-white/10 px-3 text-xs font-semibold text-white ring-1 ring-white/20 sm:flex"
              title={`Corte verificado al ${cutLabel}`}
            >
              <CalendarCheck2 className="h-3.5 w-3.5 text-teal-300" />
              <span className="tabular-nums">Corte: {cutLabel}</span>
            </span>
          )}

          {!presentationMode && (
            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Exportar vista a PDF o imprimir"
              title="Exportar vista actual como PDF o imprimir"
              className="no-print inline-flex h-9 w-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white/10 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20 2xl:w-auto 2xl:px-3"
            >
              <Printer className="h-4 w-4 text-cyan-200" />
              <span className="hidden 2xl:inline">PDF</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setPresentationMode((v) => !v)}
            title={presentationMode ? 'Salir de modo presentación' : 'Modo presentación ejecutiva'}
            aria-label={presentationMode ? 'Salir de modo presentación' : 'Activar modo presentación'}
            className={`no-print inline-flex h-9 w-9 items-center justify-center gap-1.5 rounded-full text-xs font-bold ring-1 transition 2xl:w-auto 2xl:px-3 ${
              presentationMode
                ? 'bg-[#FFC000] text-[#292035] ring-[#FFC000]'
                : 'bg-white/10 text-white ring-white/20 hover:bg-white/20'
            }`}
          >
            <Presentation className="h-4 w-4" />
            <span className="hidden 2xl:inline">{presentationMode ? 'Salir' : 'Presentar'}</span>
          </button>

          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label="Cambiar modo claro u oscuro"
            title={dark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="no-print flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white ring-1 ring-white/20 transition hover:bg-white/20"
          >
            {dark ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-purple-100" />}
          </button>
        </div>
      </div>
    </header>
  );
}
