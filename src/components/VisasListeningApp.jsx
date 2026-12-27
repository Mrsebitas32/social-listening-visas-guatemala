import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileSpreadsheet,
  Flame,
  Globe2,
  HeartPulse,
  Info,
  Newspaper,
  RotateCcw,
  Scale,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import {
  MONITORING_AXES_CONFIG,
  NARRATIVES_META,
  VERIFIED_REFERENCE_SOURCES,
} from '../data/visasDomain';
import { formatInt, formatReach, normalizeListeningText } from '../listening/listeningUtils';
import Navbar, { THEME_PRESETS } from './Navbar';
import FilterBar from './FilterBar';
import SanctionedActorsSection from './SanctionedActorsSection';
import BrumAiDrawer from './BrumAiDrawer';
import {
  buildVisasAiContext,
  buildVisasFallbackAnswer,
  getVisasDomainConfig,
  VISAS_PERIOD_OPTIONS,
} from '../utils/brumAiDomain';
import { getChannelColor, SocialChannelIcon } from './SocialChannelIcons';
import {
  ChannelPolarityMatrix,
  DailyEvolutionChart,
  DailyTimelineStory,
  EmotionRadarInfographic,
  FiveQuestionsExecutiveGrid,
  GlassTooltip,
  InteractiveChannelSpotlight,
  InteractiveExpandingPlatformDonut,
  MediaVsStreetComparison,
  NarrativesImpactInfographic,
  PresidentialComparisonChart,
  Sanctioned20ScatterChart,
} from './PremiumCharts';

function KpiCard({ label, value, sub, accent = '#662B81', icon: Icon }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900/85">
      <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: accent }} />
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {label}
        </span>
        {Icon && (
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${accent}1A`, color: accent }}
          >
            <Icon className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="mt-2 font-display text-2xl font-extrabold tabular-nums text-slate-900 dark:text-white">
        {value}
      </div>
      {sub && <div className="mt-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">{sub}</div>}
    </div>
  );
}

function SentimentBadge({ sentiment }) {
  const s = String(sentiment || 'neutral').toLowerCase();
  if (s === 'positive' || s === 'positivo') {
    return (
      <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-900">
        Positivo
      </span>
    );
  }
  if (s === 'negative' || s === 'negativo') {
    return (
      <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-900">
        Negativo
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700">
      Neutral
    </span>
  );
}

export default function VisasListeningApp() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // Clean 2-tab executive shell: 'visual' (all charts & infographics) | 'details' (tables, quotes & methodology)
  const [activeTab, setActiveTab] = useState('visual');
  const [dark, setDark] = useState(false);
  const [themePreset, setThemePreset] = useState('brum');
  const [presentationMode, setPresentationMode] = useState(false);
  const [brumAiOpen, setBrumAiOpen] = useState(false);

  // Global 100% reactive filters
  const [periodMode, setPeriodMode] = useState('event23'); // 'event23' | '7d' | '30d' | 'custom'
  const [customStart, setCustomStart] = useState('2026-12-23');
  const [customEnd, setCustomEnd] = useState('2026-12-26');
  const [selectedPlatform, setSelectedPlatform] = useState('ALL');
  const [selectedLens, setSelectedLens] = useState('ALL');

  // Voices explorer local controls (inside Detalle y Tablas)
  const [searchQuery, setSearchQuery] = useState('');
  const [sentimentFilter, setSentimentFilter] = useState('ALL');
  const [narrativeFilter, setNarrativeFilter] = useState('ALL');
  const [onlyIronic, setOnlyIronic] = useState(false);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.__VISAS_LISTENING_DATA__) {
      setData(window.__VISAS_LISTENING_DATA__);
      setLoading(false);
      return;
    }
    fetch('./data/visas-guatemala.json')
      .then((res) => res.json())
      .then((json) => {
        setData(json);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const activePresetObj = useMemo(
    () => THEME_PRESETS.find((t) => t.id === themePreset) || THEME_PRESETS[0],
    [themePreset]
  );

  const view = useMemo(() => {
    if (!data) return null;

    const all30 = data.dailySeries || [];
    const minDate = all30[0]?.date || '2026-11-26';
    const maxDate = all30[all30.length - 1]?.date || '2026-12-26';

    let rangeStart = '2026-12-23';
    let rangeEnd = maxDate;
    if (periodMode === '7d') {
      rangeStart = all30[Math.max(0, all30.length - 7)]?.date || '2026-12-20';
    } else if (periodMode === '30d') {
      rangeStart = minDate;
    } else if (periodMode === 'custom') {
      rangeStart = customStart || minDate;
      rangeEnd = customEnd || maxDate;
    }

    let rawSeries = all30;
    const isCoyunturaOnly = rangeStart >= '2026-12-23';
    if (selectedPlatform !== 'ALL' && data.platformDaily?.[selectedPlatform]) {
      rawSeries = data.platformDaily[selectedPlatform];
    } else if (selectedLens !== 'ALL' && data.lensDaily?.[selectedLens]) {
      rawSeries = data.lensDaily[selectedLens];
    }

    const daily = rawSeries.filter((d) => d.date >= rangeStart && d.date <= rangeEnd);
    const effectiveDaily = daily.length > 0 ? daily : rawSeries;

    const mentions = effectiveDaily.reduce((s, d) => s + (d.mentions || 0), 0);
    const reach = effectiveDaily.reduce((s, d) => s + (d.reach || 0), 0);
    const positive = effectiveDaily.reduce((s, d) => s + (d.positive || 0), 0);
    const negative = effectiveDaily.reduce((s, d) => s + (d.negative || 0), 0);
    const neutral = Math.max(0, mentions - positive - negative);
    const pct = (n) => (mentions > 0 ? Number(((n / mentions) * 100).toFixed(1)) : 0);

    const SOCIAL_PLATFORMS = ['Facebook', 'Instagram', 'X (Twitter)', 'TikTok', 'YouTube/Videos', 'Otras redes'];
    const basePlatforms = data.platforms || [];
    const activePlatforms =
      selectedPlatform !== 'ALL'
        ? basePlatforms.filter((p) => p.platform === selectedPlatform)
        : selectedLens === 'CIUD'
        ? basePlatforms.filter((p) => SOCIAL_PLATFORMS.includes(p.platform))
        : basePlatforms;

    const socialTotal = activePlatforms
      .filter((p) => SOCIAL_PLATFORMS.includes(p.platform))
      .reduce((s, p) => s + (p.mentions || 0), 0);
    const pressTotal = activePlatforms
      .filter((p) => ['Noticias', 'Blogs/Web'].includes(p.platform))
      .reduce((s, p) => s + (p.mentions || 0), 0);
    const channelSum = socialTotal + pressTotal || 1;

    const narratives = (data.narratives || [])
      .map((n) => {
        const meta = NARRATIVES_META.find((m) => m.id === n.id) || {};
        return { ...meta, ...n };
      })
      .filter((n) => selectedLens === 'ALL' || !n.lenses || n.lenses.includes(selectedLens));

    const topAuthors = (data.mediaEcosystem?.topAuthors || []).filter((a) => {
      if (selectedPlatform !== 'ALL' && a.platform !== selectedPlatform) return false;
      if (selectedLens === 'CIUD' && a.platform === 'Noticias') return false;
      return true;
    });

    const filterVoiceList = (arr = []) =>
      arr.filter((v) => {
        if (selectedPlatform !== 'ALL' && v.platform !== selectedPlatform) return false;
        if (selectedLens !== 'ALL' && v.lens && v.lens !== selectedLens) return false;
        return true;
      });

    const citizenVoices = {
      supportUsMeasure: filterVoiceList(data.citizenVoices?.supportUsMeasure),
      critiqueUsMeasure: filterVoiceList(data.citizenVoices?.critiqueUsMeasure),
      demandEvidence: filterVoiceList(data.citizenVoices?.demandEvidence),
      politicalDistrust: filterVoiceList(data.citizenVoices?.politicalDistrust),
      ironyAudit: (data.citizenVoices?.ironyAudit || []).filter(
        (v) => selectedPlatform === 'ALL' || v.platform === selectedPlatform
      ),
    };

    const q = normalizeListeningText(searchQuery);
    const explorerItems = (data.mentionsSample || []).filter((m) => {
      if (selectedPlatform !== 'ALL' && m.platform !== selectedPlatform) return false;
      if (selectedLens !== 'ALL' && Array.isArray(m.lenses) && !m.lenses.includes(selectedLens)) return false;
      if (sentimentFilter !== 'ALL' && m.sentiment !== sentimentFilter) return false;
      if (narrativeFilter !== 'ALL' && !(m.narratives || []).includes(narrativeFilter)) return false;
      if (onlyIronic && !m.ironyFlag) return false;
      if (q) {
        const hay = normalizeListeningText(`${m.author} ${m.role} ${m.text} ${m.origin}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const lensStats = {};
    for (const lensKey of ['ALL', 'EEUU', 'NARCO', 'PRES', 'CIUD']) {
      const series = data.lensDaily?.[lensKey] || (lensKey === 'ALL' ? all30 : []);
      const filteredLensDays = series.filter((d) => d.date >= rangeStart && d.date <= rangeEnd);
      if (filteredLensDays.length > 0) {
        lensStats[lensKey] = {
          mentions: filteredLensDays.reduce((s, d) => s + (d.mentions || 0), 0),
          reach: filteredLensDays.reduce((s, d) => s + (d.reach || 0), 0),
        };
      } else {
        const raw = data.lensCounts?.[lensKey];
        lensStats[lensKey] =
          raw && typeof raw === 'object' ? raw : { mentions: Number(raw) || 0, reach: 0 };
      }
    }

    return {
      minDate,
      maxDate,
      rangeStart: effectiveDaily[0]?.date || rangeStart,
      rangeEnd: effectiveDaily[effectiveDaily.length - 1]?.date || rangeEnd,
      dayCount: effectiveDaily.length,
      daily: effectiveDaily,
      mentions,
      reach,
      positive,
      negative,
      neutral,
      positivePct: pct(positive),
      negativePct: pct(negative),
      neutralPct: pct(neutral),
      socialSharePct: Number(((socialTotal / channelSum) * 100).toFixed(1)),
      pressSharePct: Number(((pressTotal / channelSum) * 100).toFixed(1)),
      activePlatforms,
      narratives,
      topAuthors,
      citizenVoices,
      explorerItems,
      lensStats,
      isFiltered: periodMode !== 'event23' || selectedPlatform !== 'ALL' || selectedLens !== 'ALL',
    };
  }, [
    data,
    periodMode,
    customStart,
    customEnd,
    selectedPlatform,
    selectedLens,
    searchQuery,
    sentimentFilter,
    narrativeFilter,
    onlyIronic,
  ]);

  const handleResetAll = () => {
    setPeriodMode('event23');
    setSelectedPlatform('ALL');
    setSelectedLens('ALL');
    setCustomStart('2026-12-23');
    setCustomEnd('2026-12-26');
  };

  const openDetailsAnchor = (anchorId, prefillSearch = '') => {
    if (prefillSearch) setSearchQuery(prefillSearch);
    setActiveTab('details');
    setTimeout(() => {
      if (anchorId) {
        const el = document.getElementById(anchorId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 60);
  };

  const visasAiContext = useMemo(
    () =>
      buildVisasAiContext({
        data,
        view,
        activeTab,
        periodMode,
        selectedPlatform,
        selectedLens,
      }),
    [data, view, activeTab, periodMode, selectedPlatform, selectedLens]
  );

  const visasDomainConfig = useMemo(() => getVisasDomainConfig(activeTab), [activeTab]);

  if (loading || !data || !view) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F7F4F9] text-sm font-bold text-[#662B81]">
        Cargando tablero de Escucha Digital Brum...
      </div>
    );
  }

  const dual = data.dualSentiment || {};
  const sentimentPie = [
    { name: 'Positivo', value: view.positive, color: '#059669' },
    { name: 'Neutral', value: view.neutral, color: '#94A3B8' },
    { name: 'Negativo', value: view.negative, color: '#E11D48' },
  ];

  return (
    <div
      className={`min-h-screen text-slate-900 transition-colors dark:text-slate-100 ${activePresetObj.lightBg} ${activePresetObj.darkBg}`}
    >
      {/* SIERO-GRADE OFFICIAL BRUM NAVBAR (2 CLEAN TABS) */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        dark={dark}
        setDark={setDark}
        themePreset={themePreset}
        setThemePreset={setThemePreset}
        presentationMode={presentationMode}
        setPresentationMode={setPresentationMode}
        onOpenAi={() => setBrumAiOpen(true)}
        cutLabel="26 dic 2026"
      />

      {/* SIERO-GRADE STICKY COLLAPSIBLE FILTERBAR */}
      {!presentationMode && (
        <FilterBar
          periodMode={periodMode}
          setPeriodMode={setPeriodMode}
          customStart={customStart}
          setCustomStart={setCustomStart}
          customEnd={customEnd}
          setCustomEnd={setCustomEnd}
          minDate={view.minDate}
          maxDate={view.maxDate}
          activeRangeStart={view.rangeStart}
          activeRangeEnd={view.rangeEnd}
          activeDayCount={view.dayCount}
          selectedPlatform={selectedPlatform}
          setSelectedPlatform={setSelectedPlatform}
          selectedLens={selectedLens}
          setSelectedLens={setSelectedLens}
          lensStats={view.lensStats}
          themeAccent={activePresetObj.accent}
          onResetAll={handleResetAll}
        />
      )}

      <main className="mx-auto max-w-[1440px] space-y-6 px-4 py-6 sm:px-6">
        {/* Active filter context pill */}
        {view.isFiltered && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#0092A4]/35 bg-cyan-50/70 px-4 py-2.5 text-xs text-slate-800 dark:border-cyan-800 dark:bg-cyan-950/30 dark:text-cyan-100">
            <div className="flex flex-wrap items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#0092A4]" />
              <span>
                Vista filtrada activa:{' '}
                <strong>
                  {periodMode === '30d'
                    ? '30 días completos (Línea base + Coyuntura)'
                    : periodMode === '7d'
                    ? 'Últimos 7 días'
                    : periodMode === 'custom'
                    ? `Personalizado (${view.rangeStart} a ${view.rangeEnd})`
                    : 'Coyuntura (≥ 23 dic)'}
                </strong>
                {selectedPlatform !== 'ALL' && (
                  <>
                    {' '}· Plataforma: <strong>{selectedPlatform}</strong>
                  </>
                )}
                {selectedLens !== 'ALL' && (
                  <>
                    {' '}· Eje: <strong>{selectedLens}</strong>
                  </>
                )}
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-[#662B81] shadow-2xs dark:bg-slate-900 dark:text-purple-300"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Volver al corte coyuntura</span>
            </button>
          </div>
        )}

        {/* ========================================================================
            PESTAÑA 1: INFORME VISUAL (UN SOLO CANVAS CON TODAS LAS INFOGRAFÍAS)
           ======================================================================== */}
        {activeTab === 'visual' && (
          <div className="space-y-6">
            {/* 1. KPI Ribbon (100% live) */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              <KpiCard
                label="Menciones en vista"
                value={formatInt(view.mentions)}
                sub={
                  periodMode === 'event23' && selectedPlatform === 'ALL' && selectedLens === 'ALL'
                    ? `${((view.mentions / (data.kpis.total30dMentions || 1)) * 100).toFixed(1).replace('.', ',')}% del mes (${formatInt(data.kpis.total30dMentions)} en 30d)`
                    : `${view.dayCount} días activos en filtro`
                }
                accent={activePresetObj.accent}
                icon={Activity}
              />
              <KpiCard
                label="Alcance estimado"
                value={formatReach(view.reach)}
                sub={
                  periodMode === 'event23' && selectedPlatform === 'ALL' && selectedLens === 'ALL'
                    ? `${((view.reach / (data.kpis.total30dReach || 1)) * 100).toFixed(1).replace('.', ',')}% del alcance mensual (${formatReach(data.kpis.total30dReach)})`
                    : `Promedio ${formatReach(view.mentions ? view.reach / view.mentions : 0)} / mención`
                }
                accent="#0092A4"
                icon={Globe2}
              />
              <KpiCard
                label="Redes vs. Prensa"
                value={`${view.socialSharePct}% / ${view.pressSharePct}%`}
                sub="Facebook, IG, X y TikTok lideran volumen y alcance"
                accent="#D97706"
                icon={Flame}
              />
              <KpiCard
                label="Tono automático"
                value={`+${view.positivePct}% / −${view.negativePct}%`}
                sub={`Neutral: ${view.neutralPct}% · Ver auditoría dual abajo`}
                accent="#E11D48"
                icon={HeartPulse}
              />
              <KpiCard
                label="Origen Guatemala"
                value={`${data.kpis.guatemalaSharePct}%`}
                sub={`EE. UU. ${data.kpis.usSharePct}% · Otros ${Math.max(0, Number((data.kpis.internationalSharePct - data.kpis.usSharePct).toFixed(1)))}% · Sin geoloc. ${data.kpis.unknownOriginSharePct}%`}
                accent="#4F46E5"
                icon={Newspaper}
              />
            </div>

            {/* 2. Bloque Ejecutivo: 5 Preguntas Respondidas */}
            <FiveQuestionsExecutiveGrid questions={data.fiveQuestions} />

            {/* 3. Crónica día a día (23 -> 26 dic) */}
            <DailyTimelineStory timeline={data.dailyTimeline || []} />

            {/* 4. Infografía 1 & 2: Curva Diaria (Línea Base vs Pico) + Donut Interactivo Expandible */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85 lg:col-span-7">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                      Evolución diaria: línea base (30d) vs. explosión del 23 dic
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      El 23 dic multiplicó ×11,9 el ritmo previo; el 25 dic refleja el feriado navideño.
                    </p>
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setPeriodMode('30d')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        periodMode === '30d'
                          ? 'bg-[#662B81] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      30 días
                    </button>
                    <button
                      type="button"
                      onClick={() => setPeriodMode('event23')}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
                        periodMode === 'event23'
                          ? 'bg-[#0092A4] text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      23–26 dic
                    </button>
                  </div>
                </div>
                <DailyEvolutionChart
                  series={view.daily}
                  periodMode={periodMode}
                  themeAccent={activePresetObj.accent}
                />
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85 lg:col-span-5">
                <div className="mb-3">
                  <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                    Participación por plataforma (interactivo)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Pasa el cursor o haz clic en cualquier red para filtrar todo el informe.
                  </p>
                </div>
                <InteractiveExpandingPlatformDonut
                  platforms={view.activePlatforms}
                  selectedPlatform={selectedPlatform}
                  onSelectPlatform={setSelectedPlatform}
                />
              </div>
            </div>

            {/* 5. Infografías 3 & 4: Matriz de Polaridad por Red + Origen Geográfico */}
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <ChannelPolarityMatrix platforms={view.activePlatforms} />
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85 lg:col-span-5">
                <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
                  Origen geográfico de la conversación (23–26 dic)
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Guatemala lidera con 46,6% del alcance total (2,21 M), seguida por cobertura regional y EE. UU.
                </p>
                <div className="mt-4 space-y-3">
                  {(data.originBreakdown || []).map((o) => (
                    <div key={o.scope} className="space-y-1">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-slate-800 dark:text-slate-200">{o.short}</span>
                        <span className="tabular-nums text-slate-500 dark:text-slate-400">
                          <strong className="text-slate-900 dark:text-white">{formatInt(o.mentions)}</strong> ({o.sharePct}%) · {formatReach(o.reach)}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${o.sharePct}%`, backgroundColor: o.color }}
                        />
                      </div>
                      <p className="text-[10.5px] text-slate-500 dark:text-slate-400">{o.scope}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 6. Contraste Medios vs. Calle + Channel Spotlight Interactivo */}
            <MediaVsStreetComparison comparison={data.mediaVsStreet} />

            <InteractiveChannelSpotlight
              platforms={view.activePlatforms}
              topAuthors={view.topAuthors}
              selectedPlatform={selectedPlatform}
              onSelectPlatform={setSelectedPlatform}
            />

            {/* 7. Auditoría de Sentimiento Dual + Radar de Huella Emocional con Caritas */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
              <div className="mb-4 flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0092A4]/15 text-[#0092A4]">
                  <Scale className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                    Auditoría de Sentimiento Dual: Medida de EE. UU. vs. Clase Política
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Separa el tono automático del verdadero juicio político ciudadano (evitando el sesgo del sarcasmo).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
                <div className="rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    1. Tono automático en vista activa
                  </h4>
                  <div className="mt-3 flex items-center gap-4">
                    <div className="h-28 w-28 shrink-0">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie data={sentimentPie} dataKey="value" innerRadius={28} outerRadius={46} paddingAngle={2}>
                            {sentimentPie.map((entry) => (
                              <Cell key={entry.name} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip content={<GlassTooltip reachKeys={[]} />} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="space-y-1.5 text-xs tabular-nums">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
                        <span>Positivo: <strong>{view.positivePct}%</strong> ({formatInt(view.positive)})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
                        <span>Neutral: <strong>{view.neutralPct}%</strong> ({formatInt(view.neutral)})</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-full bg-rose-600" />
                        <span>Negativo: <strong>{view.negativePct}%</strong> ({formatInt(view.negative)})</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-teal-200/80 bg-teal-50/50 p-4 dark:border-teal-900/50 dark:bg-teal-950/20">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#0092A4]">
                    2. Actitud hacia la medida de EE. UU.
                  </h4>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {dual.towardUsMeasure?.basis}
                  </p>
                  <div className="mt-3 space-y-2 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span>Marco anticorrupción / respaldo</span>
                      <strong className="text-emerald-700 dark:text-emerald-400">
                        {dual.towardUsMeasure?.supportPct}% ({dual.towardUsMeasure?.supportCount})
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Marco injerencia / crítica</span>
                      <strong className="text-rose-700 dark:text-rose-400">
                        {dual.towardUsMeasure?.criticismPct}% ({dual.towardUsMeasure?.criticismCount})
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Informativo / neutro</span>
                      <strong>{dual.towardUsMeasure?.neutralOrInfoPct}%</strong>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-rose-200/80 bg-rose-50/50 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
                  <h4 className="text-xs font-extrabold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                    3. Juicio hacia los políticos señalados
                  </h4>
                  <p className="mt-1 text-[11px] text-slate-600 dark:text-slate-400">
                    {dual.towardGuatemalanPoliticians?.basis}
                  </p>
                  <div className="mt-3 space-y-2 text-xs tabular-nums">
                    <div className="flex justify-between">
                      <span>Crítica por narcopolítica / rechazo</span>
                      <strong className="text-rose-700 dark:text-rose-400">
                        {dual.towardGuatemalanPoliticians?.rejectionPct}% ({dual.towardGuatemalanPoliticians?.rejectionCount})
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Defensa / petición de pruebas</span>
                      <strong className="text-sky-700 dark:text-sky-400">
                        {dual.towardGuatemalanPoliticians?.defensePct}% ({dual.towardGuatemalanPoliticians?.defenseCount})
                      </strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Descriptivo / neutro</span>
                      <strong>{dual.towardGuatemalanPoliticians?.neutralOrInfoPct}%</strong>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <EmotionRadarInfographic
              emotions={data.emotions || []}
              themeAccent={activePresetObj.accent}
            />

            {/* 8. Gráfico Mejorado de las 6 Narrativas (Menciones + % + Alcance + Contraste) */}
            <NarrativesImpactInfographic narratives={view.narratives} />

            {/* 9. NUEVO: Mapa de Dispersión de los 20 Señalados (Menciones vs. Alcance) + Comparativa 4 Presidenciables */}
            <Sanctioned20ScatterChart
              actorStats={data.actorStats || {}}
              onSelectActor={(name) => openDetailsAnchor('sec-actors-table', name || '')}
            />

            <PresidentialComparisonChart actorStats={data.actorStats || {}} />

            {/* 10. Conclusiones Estratégicas + Nota de Cobertura Meta + Acceso a Tablas */}
            <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <AlertOctagon className="h-5 w-5 text-[#662B81]" />
                  <div>
                    <h3 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                      Conclusiones estratégicas y hoja de seguimiento
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Síntesis accionable del monitoreo + acceso a toda la evidencia documental en Detalle y Tablas.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => openDetailsAnchor('sec-citas')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#662B81] to-[#43195a] px-4 py-2 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95"
                >
                  <FileSpreadsheet className="h-4 w-4 text-[#FFC000]" />
                  <span>Ver tablas, citas y listado completo</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div className="rounded-2xl border border-purple-200/70 bg-purple-50/40 p-4 dark:border-purple-900/40 dark:bg-purple-950/20">
                  <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#662B81] dark:text-purple-300">
                    Qué está moviendo la agenda
                  </h4>
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {(data.insights?.concerns || []).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#662B81]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4 dark:border-amber-900/40 dark:bg-amber-950/20">
                  <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                    Asuntos sin respuesta
                  </h4>
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {(data.insights?.openQuestions || []).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-teal-200/70 bg-teal-50/40 p-4 dark:border-teal-900/40 dark:bg-teal-950/20">
                  <h4 className="mb-2 text-xs font-extrabold uppercase tracking-wider text-[#0092A4]">
                    Qué debemos seguir monitoreando
                  </h4>
                  <ul className="space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    {(data.insights?.monitoringPriorities || []).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0092A4]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Active Multiplatform Coverage Badge */}
              <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200/80 bg-emerald-50/60 px-4 py-3 text-xs dark:border-emerald-900/50 dark:bg-emerald-950/25">
                <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-50 ring-1 ring-blue-200/70 dark:bg-blue-950/40 dark:ring-blue-900/50">
                    <SocialChannelIcon platform="Facebook" className="h-4 w-4" />
                  </span>
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-pink-50 ring-1 ring-pink-200/70 dark:bg-pink-950/40 dark:ring-pink-900/50">
                    <SocialChannelIcon platform="Instagram" className="h-4 w-4" />
                  </span>
                </div>
                <p className="leading-relaxed text-slate-700 dark:text-slate-200">
                  <strong className="text-emerald-800 dark:text-emerald-300">Cobertura multiplataforma activa (incluye Facebook e Instagram):</strong>{' '}
                  {data.meta?.methodologySummary}
                </p>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            PESTAÑA 2: DETALLE Y TABLAS (TODA LA EVIDENCIA, CITAS, TABLAS Y METODOLOGÍA)
           ======================================================================== */}
        {activeTab === 'details' && (
          <div className="space-y-6">
            {/* Quick-jump anchor pills */}
            <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900/85">
              <span className="px-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                Ir a sección:
              </span>
              {[
                { id: 'sec-citas', label: 'Citas Ciudadanas (4 Cuadrantes)' },
                { id: 'sec-ironia', label: 'Auditoría de Ironía' },
                { id: 'sec-medios', label: 'Tablas de Medios (GT vs. Intl)' },
                { id: 'sec-actors-table', label: 'Tabla de 20 Señalados' },
                { id: 'sec-voces', label: 'Directorio de Voces Influyentes' },
                { id: 'sec-metodologia', label: 'Ficha Metodológica' },
              ].map((anc) => (
                <a
                  key={anc.id}
                  href={`#${anc.id}`}
                  className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-[#662B81] hover:text-white dark:bg-slate-800 dark:text-slate-200"
                >
                  {anc.label}
                </a>
              ))}
            </div>

            {/* 1. Citas Ciudadanas + Detalle de Narrativas */}
            <section id="sec-citas" className="scroll-mt-32 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                01. Voz Ciudadana y Posturas Verificadas (4 Cuadrantes)
              </h2>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  { key: 'supportUsMeasure', title: 'Apoyo a las medidas de EE. UU.', color: '#059669' },
                  { key: 'critiqueUsMeasure', title: 'Críticas a EE. UU. / Injerencia', color: '#E11D48' },
                  { key: 'demandEvidence', title: 'Exigencia de pruebas y transparencia', color: '#0284C7' },
                  { key: 'politicalDistrust', title: 'Desconfianza hacia la clase política', color: '#D97706' },
                ].map((group) => {
                  const items = view.citizenVoices[group.key] || [];
                  return (
                    <div
                      key={group.key}
                      className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85"
                    >
                      <div className="mb-3 flex items-center justify-between">
                        <h3 className="font-display text-sm font-extrabold" style={{ color: group.color }}>
                          {group.title}
                        </h3>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {items.length} registros
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {items.map((c, idx) => (
                          <div key={idx} className="rounded-2xl bg-slate-50/90 p-3 text-xs dark:bg-slate-800/60">
                            <p className="leading-relaxed text-slate-700 dark:text-slate-200">“{c.text}”</p>
                            <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-slate-200">
                                <SocialChannelIcon platform={c.platform} className="h-3.5 w-3.5" />
                                <span>{c.author}</span>
                              </span>
                              <div className="flex items-center gap-2">
                                <span>{c.date}</span>
                                {c.url && (
                                  <a
                                    href={c.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="inline-flex items-center gap-0.5 font-bold text-[#0092A4] hover:underline"
                                  >
                                    <span>Ver</span>
                                    <ExternalLink className="h-3 w-3" />
                                  </a>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 2. Auditoría de Ironía y Sarcasmo */}
            <section
              id="sec-ironia"
              className="scroll-mt-32 rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85"
            >
              <div className="mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <h2 className="font-display text-base font-extrabold text-slate-900 dark:text-white">
                  02. Validación cualitativa de ironía, sarcasmo y menciones ambiguas
                </h2>
              </div>
              <p className="mb-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {dual.ironyNote}
              </p>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {view.citizenVoices.ironyAudit.map((m, idx) => (
                  <div
                    key={idx}
                    className="rounded-2xl border border-amber-200/80 bg-amber-50/45 p-3.5 text-xs dark:border-amber-900/40 dark:bg-amber-950/20"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 font-extrabold text-slate-900 dark:text-white">
                        <SocialChannelIcon platform={m.platform} className="h-3.5 w-3.5" />
                        <span>{m.author}</span>
                        <span className="font-medium text-slate-500">· {m.date}</span>
                      </span>
                      <SentimentBadge sentiment={m.sentiment} />
                    </div>
                    <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-200">{m.text}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* 3. Tablas del Ecosistema Mediático */}
            <section id="sec-medios" className="scroll-mt-32 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                03. Ecosistema Mediático: Nacional (Guatemala) vs. Internacional
              </h2>
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
                  <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-extrabold text-[#662B81] dark:text-purple-300">
                    <Newspaper className="h-4 w-4" />
                    <span>Medios nacionales (Guatemala)</span>
                  </h3>
                  <div className="space-y-2.5">
                    {(data.mediaEcosystem?.topNationalMedia || []).map((m) => (
                      <div key={m.domain} className="rounded-2xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-slate-900 dark:text-white">{m.domain}</span>
                          <span className="rounded-md bg-purple-100/80 px-2 py-0.5 text-[10px] font-extrabold text-[#662B81] dark:bg-purple-950/70 dark:text-purple-200">
                            {m.channelHint}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{m.angle}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
                  <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-extrabold text-[#0092A4]">
                    <Globe2 className="h-4 w-4" />
                    <span>Prensa internacional y regional</span>
                  </h3>
                  <div className="space-y-2.5">
                    {(data.mediaEcosystem?.topInternationalMedia || []).map((m) => (
                      <div key={m.domain} className="rounded-2xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-extrabold text-slate-900 dark:text-white">{m.domain}</span>
                          <span className="rounded-md bg-cyan-100/80 px-2 py-0.5 text-[10px] font-extrabold text-[#0092A4] dark:bg-cyan-950/70 dark:text-cyan-200">
                            {m.channelHint}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300">{m.angle}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* 4. Tabla Maestra de los 20 Señalados */}
            <section id="sec-actors-table" className="scroll-mt-32 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                04. Fichas y Tabla Maestra de los 20 Actores Señalados
              </h2>
              <SanctionedActorsSection
                actorStats={data.actorStats || {}}
                onSelectActorInExplorer={(name) => openDetailsAnchor('sec-voces', name)}
              />
            </section>

            {/* 5. Directorio de Voces Influyentes */}
            <section id="sec-voces" className="scroll-mt-32 space-y-4">
              <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                05. Directorio de Voces Influyentes y Amplificadores
              </h2>
              <div className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative min-w-[220px] flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Buscar cuenta, periodista, medio o tema..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs outline-none focus:border-[#662B81] focus:bg-white dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <select
                    value={sentimentFilter}
                    onChange={(e) => setSentimentFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="ALL">Todo sentimiento</option>
                    <option value="positive">Positivo</option>
                    <option value="neutral">Neutral</option>
                    <option value="negative">Negativo</option>
                  </select>
                  <select
                    value={narrativeFilter}
                    onChange={(e) => setNarrativeFilter(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800"
                  >
                    <option value="ALL">Todas las narrativas</option>
                    {NARRATIVES_META.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.shortName}
                      </option>
                    ))}
                  </select>
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-amber-50 px-3 py-2 text-xs font-bold text-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
                    <input
                      type="checkbox"
                      checked={onlyIronic}
                      onChange={(e) => setOnlyIronic(e.target.checked)}
                    />
                    <span>Solo foco crítico</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {view.explorerItems.slice(0, 30).map((m) => (
                  <article
                    key={m.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:border-[#662B81]/40 dark:border-slate-800 dark:bg-slate-900/85"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-7 w-7 items-center justify-center rounded-lg"
                            style={{ backgroundColor: `${getChannelColor(m.platform)}18` }}
                          >
                            <SocialChannelIcon platform={m.platform} className="h-4 w-4" />
                          </span>
                          <div>
                            <div className="font-extrabold text-slate-900 dark:text-white">{m.author}</div>
                            <div className="text-[10.5px] text-slate-500">
                              {m.role} · {m.origin} · {m.date}
                            </div>
                          </div>
                        </div>
                        <SentimentBadge sentiment={m.sentiment} />
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">{m.text}</p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[11px] dark:border-slate-800">
                      <span className="font-bold tabular-nums text-[#662B81] dark:text-purple-300">
                        Audiencia: {formatReach(m.reach)}
                      </span>
                      {m.url && (
                        <a
                          href={m.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-bold text-[#0092A4] hover:underline"
                        >
                          <span>Abrir publicación</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* 6. Ficha Metodológica y Fuentes */}
            <section id="sec-metodologia" className="scroll-mt-32 grid grid-cols-1 gap-5 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
                <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-extrabold text-slate-900 dark:text-white">
                  <BookOpen className="h-4 w-4 text-[#662B81]" />
                  <span>06. Ficha metodológica y alcance del estudio</span>
                </h3>
                <ul className="space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  <li>
                    <strong>Alcance del monitoreo:</strong> {data.meta?.methodologySummary}
                  </li>
                  <li>
                    <strong>Escucha digital ≠ encuesta representativa:</strong> Mide conversación pública espontánea en medios y redes sociales, no intención de voto ponderada demográficamente.
                  </li>
                  <li>
                    <strong>Efecto estacional (Navidad 23–25 dic):</strong> La caída del 25 de diciembre responde al feriado navideño; se recomienda corte de seguimiento entre el 28 y 30 de diciembre.
                  </li>
                  <li>
                    <strong>Criterio jurídico y editorial:</strong> La restricción de visa es una decisión administrativa soberana de EE. UU. y no equivale por sí sola a una sentencia judicial.
                  </li>
                </ul>
              </div>

              <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
                <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-extrabold text-slate-900 dark:text-white">
                  <Info className="h-4 w-4 text-[#0092A4]" />
                  <span>Ejes de monitoreo y fuentes de contraste</span>
                </h3>
                <div className="mb-3 flex flex-wrap gap-1.5">
                  {MONITORING_AXES_CONFIG.map((ax) => (
                    <span
                      key={ax.slot}
                      className="rounded-full bg-slate-100 px-2.5 py-1 text-[10.5px] font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      {ax.label}
                    </span>
                  ))}
                </div>
                <ul className="space-y-2 text-xs">
                  {VERIFIED_REFERENCE_SOURCES.map((src) => (
                    <li key={src.outlet} className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-slate-900 dark:text-white">{src.outlet}</span>
                        <span className="text-[10px] font-bold text-[#0092A4]">{src.scope} · {src.date}</span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">{src.angle}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="mt-8 border-t border-slate-200/80 bg-white/80 py-4 text-center text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
        <strong>Brum · Comunicación Política y Digital</strong> · Estudio de Escucha Digital e Inteligencia Reputacional · Guatemala · Corte verificado al 26 de diciembre de 2026
      </footer>

      <BrumAiDrawer
        context={visasAiContext}
        domainConfig={visasDomainConfig}
        periodOptions={VISAS_PERIOD_OPTIONS}
        activePeriod={periodMode}
        onChangePeriod={setPeriodMode}
        fallbackBuilder={buildVisasFallbackAnswer}
        open={brumAiOpen}
        setOpen={setBrumAiOpen}
      />
    </div>
  );
}
