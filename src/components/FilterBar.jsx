import React, { useState } from 'react';
import {
  Calendar,
  CalendarRange,
  ChevronDown,
  ChevronUp,
  Flame,
  Layers,
  Radio,
  RotateCcw,
  Scale,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { LENS_OPTIONS } from '../data/visasDomain';
import { formatInt, formatReach } from '../listening/listeningUtils';
import { SocialChannelIcon } from './SocialChannelIcons';

const PERIODS = [
  { id: 'event23', label: 'Coyuntura (≥23 dic)' },
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
];

const PLATFORM_BUTTONS = [
  { id: 'ALL', label: 'Todas' },
  { id: 'Noticias', label: 'Noticias' },
  { id: 'Facebook', label: 'Facebook' },
  { id: 'Instagram', label: 'Instagram' },
  { id: 'X (Twitter)', label: 'X (Twitter)' },
  { id: 'TikTok', label: 'TikTok' },
  { id: 'YouTube/Videos', label: 'YouTube / Videos' },
  { id: 'Blogs/Web', label: 'Blogs y Web' },
  { id: 'Otras redes', label: 'Otras redes' },
];

const LENS_ICONS = {
  ALL: Layers,
  EEUU: Scale,
  NARCO: Flame,
  PRES: Users,
  CIUD: Radio,
};

function fmtDateShort(iso = '') {
  if (!iso || iso.length < 10) return iso;
  const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const m = Number(iso.slice(5, 7)) - 1;
  const d = Number(iso.slice(8, 10));
  return `${d} ${months[m] || ''}`;
}

export default function FilterBar({
  periodMode,
  setPeriodMode,
  customStart,
  setCustomStart,
  customEnd,
  setCustomEnd,
  minDate = '2026-11-27',
  maxDate = '2026-12-26',
  activeRangeStart,
  activeRangeEnd,
  activeDayCount,
  selectedPlatform,
  setSelectedPlatform,
  selectedLens,
  setSelectedLens,
  lensStats = {},
  themeAccent = '#662B81',
  onResetAll,
}) {
  const [showCustomDates, setShowCustomDates] = useState(false);
  const [axesOpen, setAxesOpen] = useState(true);

  const hasAnyFilter =
    periodMode !== 'event23' || selectedPlatform !== 'ALL' || selectedLens !== 'ALL';

  return (
    <div className="no-print sticky top-0 z-30 border-b border-slate-200/80 bg-white/92 shadow-xs backdrop-blur-md dark:border-slate-800/80 dark:bg-slate-900/92">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2 px-4 py-2.5 sm:px-6">
        {/* ROW 1: Big Siero Date Presets + Official Brand Icon Platform Filter + Range Badge + Hide/Show Axes */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Period Presets (large, tactile Siero pill) */}
            <div className="flex flex-wrap items-center gap-1 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800">
              <Calendar className="ml-1.5 mr-1 h-4 w-4 text-slate-400" />
              {PERIODS.map((p) => {
                const active = periodMode === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setPeriodMode(p.id);
                      setShowCustomDates(false);
                    }}
                    className={`rounded-xl px-3 py-1.5 font-display text-xs font-bold transition sm:text-sm ${
                      active
                        ? 'text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                    }`}
                    style={active ? { backgroundColor: themeAccent } : undefined}
                  >
                    {p.label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  if (!customStart) setCustomStart(activeRangeStart || '2026-12-23');
                  if (!customEnd) setCustomEnd(activeRangeEnd || maxDate);
                  setShowCustomDates((v) => !v);
                }}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-display text-xs font-bold transition sm:text-sm ${
                  periodMode === 'custom' || showCustomDates
                    ? 'bg-[#0092A4] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                }`}
              >
                <CalendarRange className="h-3.5 w-3.5" />
                <span>Fechas</span>
                <ChevronDown
                  className={`h-3 w-3 transition-transform ${showCustomDates ? 'rotate-180' : ''}`}
                />
              </button>
            </div>

            {/* Social & Media Platform Filter with OFFICIAL COLOR BRAND LOGOS */}
            <div
              className="flex flex-wrap items-center gap-1 rounded-2xl bg-white p-1.5 shadow-sm ring-1 ring-slate-200/80 dark:bg-slate-900 dark:ring-slate-800"
              role="group"
              aria-label="Filtrar por plataforma"
            >
              {PLATFORM_BUTTONS.map((plat) => {
                const active = selectedPlatform === plat.id;
                if (plat.id === 'ALL') {
                  return (
                    <button
                      key={plat.id}
                      type="button"
                      onClick={() => setSelectedPlatform('ALL')}
                      className={`rounded-xl px-3.5 py-1.5 font-display text-xs font-bold transition sm:text-sm ${
                        active
                          ? 'text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                      }`}
                      style={active ? { backgroundColor: themeAccent } : undefined}
                    >
                      Todas
                    </button>
                  );
                }
                return (
                  <button
                    key={plat.id}
                    type="button"
                    onClick={() => setSelectedPlatform(active ? 'ALL' : plat.id)}
                    title={`Filtrar: ${plat.label}`}
                    aria-label={`Filtrar por ${plat.label}`}
                    className={`flex h-9 w-10 items-center justify-center rounded-xl transition ${
                      active
                        ? 'bg-slate-900 text-white shadow-sm dark:bg-white dark:text-slate-900'
                        : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    <SocialChannelIcon
                      platform={plat.id}
                      className="h-4.5 w-4.5 sm:h-5 sm:w-5"
                      brandColor={!active}
                      color={active ? 'currentColor' : undefined}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right side: Date Range Badge + Ocultar/Mostrar ejes + Restablecer */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowCustomDates((v) => !v)}
              className="inline-flex items-center gap-2 rounded-2xl bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs ring-1 ring-slate-200/80 transition hover:ring-[#0092A4]/50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800"
            >
              <CalendarRange className="h-4 w-4 text-[#0092A4]" />
              <span className="tabular-nums text-[13px] font-bold">
                {fmtDateShort(activeRangeStart)} – {fmtDateShort(activeRangeEnd)}
              </span>
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                {activeDayCount} {activeDayCount === 1 ? 'día' : 'días'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAxesOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-2xl bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-xs ring-1 ring-slate-200/80 transition hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-200 dark:ring-slate-800"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#662B81] dark:text-purple-300" />
              <span>{axesOpen ? 'Ocultar ejes' : 'Mostrar ejes'}</span>
              {axesOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            {hasAnyFilter && (
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setShowCustomDates(false);
                }}
                className="inline-flex items-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold text-[#662B81] transition hover:bg-purple-50 dark:text-purple-300 dark:hover:bg-purple-950/50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Restablecer</span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Custom Date Range Panel (identical to Siero) */}
        {showCustomDates && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 shadow-sm ring-1 ring-[#0092A4]/35 dark:bg-slate-900 dark:ring-[#00C2D6]/35">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2">
                <label htmlFor="visas-date-from" className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Desde
                </label>
                <input
                  id="visas-date-from"
                  type="date"
                  min={minDate}
                  max={customEnd || maxDate}
                  value={customStart || activeRangeStart}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setCustomStart(e.target.value);
                    if (!customEnd) setCustomEnd(activeRangeEnd || maxDate);
                    setPeriodMode('custom');
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#0092A4] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
              <div className="flex items-center gap-2">
                <label htmlFor="visas-date-to" className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Hasta
                </label>
                <input
                  id="visas-date-to"
                  type="date"
                  min={customStart || minDate}
                  max={maxDate}
                  value={customEnd || activeRangeEnd}
                  onChange={(e) => {
                    if (!e.target.value) return;
                    setCustomEnd(e.target.value);
                    if (!customStart) setCustomStart(activeRangeStart || minDate);
                    setPeriodMode('custom');
                  }}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-[#0092A4] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>
                Histórico verificado: <strong>{fmtDateShort(minDate)} – {fmtDateShort(maxDate)}</strong> (31 días)
              </span>
              <button
                type="button"
                onClick={() => setShowCustomDates(false)}
                className="rounded-lg bg-[#0092A4] px-2.5 py-1 font-bold text-white transition hover:opacity-90"
              >
                Listo
              </button>
            </div>
          </div>
        )}

        {/* ROW 2: Collapsible Visual Axis Cards (Siero Brand Cards style) */}
        {axesOpen && (
          <div className="border-t border-slate-200/70 pt-2 dark:border-slate-800/70">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {LENS_OPTIONS.map((lens) => {
                const Icon = LENS_ICONS[lens.id] || Layers;
                const active = selectedLens === lens.id;
                const dimmed = selectedLens !== 'ALL' && !active && lens.id !== 'ALL';
                const st = lensStats[lens.id] || { mentions: 0, reach: 0 };
                return (
                  <button
                    key={lens.id}
                    type="button"
                    onClick={() => setSelectedLens(active && lens.id !== 'ALL' ? 'ALL' : lens.id)}
                    className={`group flex items-center gap-2.5 rounded-2xl px-3 py-2 text-left transition-all ${
                      active
                        ? 'text-white shadow-md'
                        : dimmed
                        ? 'bg-slate-100/75 text-slate-400 opacity-60 ring-1 ring-slate-200/60 hover:bg-white hover:opacity-100 dark:bg-slate-800/40 dark:ring-slate-800'
                        : 'bg-white text-slate-800 ring-1 ring-slate-200/80 hover:-translate-y-0.5 hover:shadow-sm dark:bg-slate-900/80 dark:text-slate-100 dark:ring-slate-800'
                    }`}
                    style={
                      active
                        ? {
                            background:
                              lens.id === 'ALL'
                                ? `linear-gradient(135deg, ${themeAccent} 0%, #43195a 100%)`
                                : lens.color,
                          }
                        : undefined
                    }
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ring-2 transition ${
                        active
                          ? 'bg-white/20 text-white ring-white/50'
                          : 'bg-slate-50 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700'
                      }`}
                      style={!active ? { color: lens.color, borderColor: lens.color } : undefined}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-display text-[12.5px] font-extrabold leading-tight sm:text-[13px]">
                        {lens.name}
                      </span>
                      <span
                        className={`mt-0.5 flex items-center gap-1.5 text-[11px] font-semibold tabular-nums ${
                          active ? 'text-white/90' : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <span>{formatInt(st.mentions)} menc.</span>
                        <span>·</span>
                        <span>{formatReach(st.reach)}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
