import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Sector,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from 'recharts';
import {
  CheckCircle2,
  ExternalLink,
  Radar as RadarIcon,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { SANCTIONED_ACTORS } from '../data/visasDomain';
import { formatInt, formatReach } from '../listening/listeningUtils';
import {
  getChannelColor,
  getEmotionFace,
  SocialChannelIcon,
} from './SocialChannelIcons';

/**
 * Tooltip glassmórfico oscuro oficial Brum/Siero para todas las gráficas.
 */
export function GlassTooltip({ active, payload, label, reachKeys = ['reach'] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-white/15 bg-[#1C1229]/95 px-3.5 py-2.5 text-xs text-white shadow-xl backdrop-blur-md">
      {label && <div className="mb-1.5 font-extrabold text-cyan-200">{label}</div>}
      <div className="space-y-1 tabular-nums">
        {payload.map((entry, idx) => {
          const isReach = reachKeys.includes(entry.dataKey);
          return (
            <div key={idx} className="flex items-center justify-between gap-4 text-[11px]">
              <span className="flex items-center gap-1.5 text-slate-200">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: entry.color || entry.fill || '#00B4D8' }}
                />
                <span>{entry.name}</span>
              </span>
              <strong className="font-extrabold text-white">
                {isReach ? formatReach(entry.value) : formatInt(entry.value)}
              </strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 1) Bloque Ejecutivo: Las 5 Preguntas del Brief Respondidas con Dato y Conclusión.
 */
export function FiveQuestionsExecutiveGrid({ questions = [] }) {
  const [expanded, setExpanded] = useState(null);
  if (!questions.length) return null;

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#662B81]/10 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#662B81] dark:bg-purple-900/40 dark:text-purple-200">
            <Sparkles className="h-3 w-3" />
            <span>Síntesis Ejecutiva · 5 Preguntas Respondidas</span>
          </span>
          <h2 className="mt-1 font-display text-lg font-extrabold text-slate-900 dark:text-white">
            Lo esencial del sondeo digital en 60 segundos
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Respuestas directas con evidencia verificada para presentación gerencial.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
        {questions.map((item) => {
          const isOpen = expanded === item.num;
          return (
            <button
              key={item.num}
              type="button"
              onClick={() => setExpanded(isOpen ? null : item.num)}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[#662B81]/40 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-800/50 dark:hover:bg-slate-800"
            >
              <span
                className="absolute inset-x-0 top-0 h-1"
                style={{ backgroundColor: item.accent }}
              />
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="inline-flex h-6 w-6 items-center justify-center rounded-lg text-[11px] font-extrabold text-white shadow-xs"
                    style={{ backgroundColor: item.accent }}
                  >
                    {item.num}
                  </span>
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 opacity-80" />
                </div>
                <h3 className="mt-2.5 text-xs font-extrabold leading-snug text-slate-900 dark:text-white">
                  {item.question}
                </h3>
                <p
                  className="mt-2 text-[11.5px] font-bold leading-snug"
                  style={{ color: item.accent }}
                >
                  {item.verdict}
                </p>
                <p className={`mt-2 text-[11px] leading-relaxed text-slate-600 dark:text-slate-300 ${isOpen ? '' : 'line-clamp-4'}`}>
                  {item.answer}
                </p>
              </div>
              <div className="mt-3 border-t border-slate-200/70 pt-2 text-[10.5px] font-bold tabular-nums text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
                {item.metric}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}

/**
 * 2) Curva Temporal Combinada (Menciones + Alcance + Hito 23 dic).
 */
export function DailyEvolutionChart({ series = [], periodMode = 'event23', themeAccent = '#662B81' }) {
  if (!series.length) return null;
  const showEventLine = series.some((d) => d.date === '2026-12-23') && series.length > 4;

  return (
    <div className="h-[300px] w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={series} margin={{ top: 12, right: 12, left: -6, bottom: 0 }}>
          <defs>
            <linearGradient id="brumBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={themeAccent} stopOpacity={0.95} />
              <stop offset="100%" stopColor={themeAccent} stopOpacity={0.55} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" opacity={0.35} />
          <XAxis dataKey="shortDate" tick={{ fontSize: 11, fontWeight: 600 }} />
          <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 11 }}
            tickFormatter={(v) => formatReach(v)}
          />
          <Tooltip content={<GlassTooltip reachKeys={['reach']} />} />
          {showEventLine && (
            <ReferenceLine
              yAxisId="left"
              x="23 dic"
              stroke="#E11D48"
              strokeWidth={2}
              strokeDasharray="4 4"
              label={{
                value: 'Comunicado 23 dic',
                position: 'top',
                fill: '#E11D48',
                fontSize: 10.5,
                fontWeight: 800,
              }}
            />
          )}
          <Bar
            yAxisId="left"
            dataKey="mentions"
            name="Menciones"
            fill="url(#brumBarGrad)"
            radius={[8, 8, 0, 0]}
            maxBarSize={periodMode === 'event23' ? 54 : 24}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="reach"
            name="Alcance estimado"
            stroke="#0092A4"
            strokeWidth={3}
            dot={{ r: 3.5, fill: '#0092A4', stroke: '#ffffff', strokeWidth: 1.5 }}
            activeDot={{ r: 6, fill: '#FFC000', stroke: '#292035', strokeWidth: 2 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * 3) Donut Interactivo con Rebanada Expandible + Halo (idéntico a Movilidad Guatemala).
 */
function renderExpandingSlice(props) {
  const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
  return (
    <g>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius - 3}
        outerRadius={outerRadius + 9}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        cornerRadius={5}
      />
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={outerRadius + 12}
        outerRadius={outerRadius + 16}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
        fillOpacity={0.45}
      />
    </g>
  );
}

export function InteractiveExpandingPlatformDonut({
  platforms = [],
  selectedPlatform = 'ALL',
  onSelectPlatform,
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const totalMentions = useMemo(
    () => platforms.reduce((s, p) => s + (p.mentions || 0), 0),
    [platforms]
  );

  const slices = useMemo(
    () =>
      platforms.map((p) => ({
        ...p,
        color: getChannelColor(p.platform),
      })),
    [platforms]
  );

  const activeSlice = slices[activeIndex] || slices[0];
  if (!slices.length) return null;

  return (
    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-12">
      <div className="relative h-[240px] sm:col-span-5">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={slices}
              dataKey="mentions"
              nameKey="platform"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={84}
              paddingAngle={2.5}
              activeIndex={activeIndex}
              activeShape={renderExpandingSlice}
              onMouseEnter={(_, idx) => setActiveIndex(idx)}
              onClick={(entry) =>
                onSelectPlatform &&
                onSelectPlatform(selectedPlatform === entry.platform ? 'ALL' : entry.platform)
              }
            >
              {slices.map((s) => (
                <Cell key={s.platform} fill={s.color} cursor="pointer" />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        {/* Center Dynamic Readout */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-lg font-extrabold tabular-nums text-slate-900 dark:text-white">
            {activeSlice ? `${activeSlice.sharePct}%` : formatInt(totalMentions)}
          </span>
          <span className="max-w-[90px] truncate text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {activeSlice?.platform || 'Total'}
          </span>
        </div>
      </div>

      <div className="space-y-1.5 sm:col-span-7">
        {slices.map((s, idx) => {
          const isHovered = idx === activeIndex;
          const isFiltered = selectedPlatform === s.platform;
          return (
            <button
              key={s.platform}
              type="button"
              onMouseEnter={() => setActiveIndex(idx)}
              onClick={() =>
                onSelectPlatform && onSelectPlatform(isFiltered ? 'ALL' : s.platform)
              }
              className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3 py-2 text-left text-xs transition ${
                isFiltered
                  ? 'border-[#0092A4] bg-cyan-50/70 shadow-xs dark:border-cyan-500 dark:bg-cyan-950/30'
                  : isHovered
                  ? 'border-slate-300 bg-white shadow-xs dark:border-slate-700 dark:bg-slate-800'
                  : 'border-transparent bg-slate-50/70 hover:bg-white dark:bg-slate-800/40'
              }`}
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
                  style={{ backgroundColor: `${s.color}18` }}
                >
                  <SocialChannelIcon platform={s.platform} className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="truncate font-extrabold text-slate-900 dark:text-white">
                    {s.platform}
                  </div>
                  <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                    Alcance: {formatReach(s.reach)}
                  </div>
                </div>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <div className="font-extrabold text-slate-900 dark:text-white">
                  {formatInt(s.mentions)}{' '}
                  <span className="text-[11px] font-semibold text-slate-500">({s.sharePct}%)</span>
                </div>
                <div className="text-[10px] font-bold">
                  <span className="text-emerald-600">+{s.positive}</span> ·{' '}
                  <span className="text-rose-600">−{s.negative}</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 4) Cinta Proporcional Multicolor + Channel Spotlight Interactivo (Movilidad style).
 */
export function InteractiveChannelSpotlight({
  platforms = [],
  topAuthors = [],
  selectedPlatform = 'ALL',
  onSelectPlatform,
}) {
  const [focusedPlat, setFocusedPlat] = useState(
    selectedPlatform !== 'ALL' ? selectedPlatform : platforms[0]?.platform || 'Noticias'
  );

  const activeName = selectedPlatform !== 'ALL' ? selectedPlatform : focusedPlat;
  const activeChannel =
    platforms.find((p) => p.platform === activeName) || platforms[0];

  const matchingAuthors = useMemo(() => {
    if (!activeChannel) return [];
    return topAuthors
      .filter((a) => a.platform === activeChannel.platform)
      .slice(0, 5);
  }, [activeChannel, topAuthors]);

  if (!platforms.length) return null;

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
            Radiografía interactiva por plataforma
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Haz clic en cualquier red para inspeccionar su alcance promedio, rol y principales cuentas activas.
          </p>
        </div>
        {activeChannel && (
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold text-white shadow-xs"
            style={{ backgroundColor: getChannelColor(activeChannel.platform) }}
          >
            <SocialChannelIcon platform={activeChannel.platform} className="h-3.5 w-3.5" color="#ffffff" />
            <span>{activeChannel.platform} · {activeChannel.sharePct}%</span>
          </span>
        )}
      </div>

      {/* Multi-color stacked ribbon */}
      <div className="mb-4 flex h-4 w-full overflow-hidden rounded-full bg-slate-200/70 p-0.5 shadow-inner dark:bg-slate-800">
        {platforms.map((p) => {
          const isSel = activeChannel?.platform === p.platform;
          return (
            <button
              key={p.platform}
              type="button"
              onClick={() => {
                setFocusedPlat(p.platform);
                if (onSelectPlatform) onSelectPlatform(p.platform);
              }}
              onMouseEnter={() => setFocusedPlat(p.platform)}
              title={`${p.platform}: ${formatInt(p.mentions)} menciones (${p.sharePct}%)`}
              className={`h-full transition-all first:rounded-l-full last:rounded-r-full ${
                isSel ? 'scale-y-110 opacity-100 ring-1 ring-white' : 'opacity-75 hover:opacity-100'
              }`}
              style={{
                width: `${Math.max(p.sharePct, 2.5)}%`,
                backgroundColor: getChannelColor(p.platform),
              }}
            />
          );
        })}
      </div>

      {activeChannel && (
        <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50 lg:grid-cols-12">
          <div className="space-y-2 lg:col-span-5">
            <div className="flex items-center gap-2.5">
              <span
                className="flex h-10 w-10 items-center justify-center rounded-xl shadow-xs"
                style={{ backgroundColor: `${getChannelColor(activeChannel.platform)}1A` }}
              >
                <SocialChannelIcon platform={activeChannel.platform} className="h-5 w-5" />
              </span>
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  {activeChannel.platform}
                </h4>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {formatInt(activeChannel.mentions)} menciones · {formatReach(activeChannel.reach)} alcance
                </p>
              </div>
            </div>
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {activeChannel.role}
            </p>
            <div className="grid grid-cols-3 gap-2 pt-1 text-center text-[11px]">
              <div className="rounded-xl bg-white p-2 shadow-2xs dark:bg-slate-900">
                <div className="font-extrabold text-slate-900 dark:text-white">
                  {formatReach(activeChannel.mentions ? activeChannel.reach / activeChannel.mentions : 0)}
                </div>
                <div className="text-[10px] text-slate-500">Alc./mención</div>
              </div>
              <div className="rounded-xl bg-emerald-50 p-2 dark:bg-emerald-950/40">
                <div className="font-extrabold text-emerald-700 dark:text-emerald-300">
                  +{activeChannel.posRate ?? 0}%
                </div>
                <div className="text-[10px] text-emerald-700/80 dark:text-emerald-300/80">Positivo</div>
              </div>
              <div className="rounded-xl bg-rose-50 p-2 dark:bg-rose-950/40">
                <div className="font-extrabold text-rose-700 dark:text-rose-300">
                  −{activeChannel.negRate ?? 0}%
                </div>
                <div className="text-[10px] text-rose-700/80 dark:text-rose-300/80">Negativo</div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h5 className="mb-2 text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Cuentas clave detectadas en {activeChannel.platform}
            </h5>
            {matchingAuthors.length > 0 ? (
              <div className="space-y-1.5">
                {matchingAuthors.map((a) => (
                  <div
                    key={a.name}
                    className="flex items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-xs shadow-2xs dark:bg-slate-900"
                  >
                    <div className="min-w-0">
                      <span className="font-extrabold text-slate-900 dark:text-white">@{a.name}</span>
                      <span className="ml-2 text-[11px] text-slate-500 dark:text-slate-400">
                        {a.role} · {a.origin}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
                      <span className="font-bold text-[#662B81] dark:text-purple-300">
                        {formatReach(a.followers)} seg.
                      </span>
                      {a.url && (
                        <a
                          href={a.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#0092A4] hover:underline"
                          title="Ver publicación"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="rounded-xl bg-white/70 p-3 text-xs text-slate-500 dark:bg-slate-900/60 dark:text-slate-400">
                En {activeChannel.platform} el volumen se distribuye principalmente en portales periodísticos y medios digitales listados en la matriz de ecosistemas mediáticos.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 5) Radar de Huella Emocional con CARAS EXPRESIVAS + Contraste Volumen vs Alcance.
 */
export function EmotionRadarInfographic({ emotions = [], themeAccent = '#662B81' }) {
  if (!emotions.length) return null;

  const totalTagged = emotions.reduce((s, e) => s + (e.mentions || 0), 0);
  const posGroup = emotions
    .filter((e) => e.polarity === 'positive')
    .reduce((s, e) => s + (e.mentions || 0), 0);
  const posPct = totalTagged ? Number(((posGroup / totalTagged) * 100).toFixed(1)) : 0;
  const negPct = Number((100 - posPct).toFixed(1));

  const radarData = emotions.map((item) => {
    const face = getEmotionFace(item.key, item.label);
    return {
      ...item,
      emotionAxis: `${face.emoji} ${face.label}`,
      shortLabel: face.label,
      emoji: face.emoji,
    };
  });

  const maxPct = Math.max(...radarData.map((d) => d.pct || 0), 22);
  const domainMax = Math.ceil((maxPct + 4) / 5) * 5;

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#662B81]/10 text-[#662B81] dark:bg-purple-900/40 dark:text-purple-200">
            <RadarIcon className="h-4 w-4" />
          </span>
          <div>
            <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
              Huella Emocional de la Conversación ({formatInt(totalTagged)} menciones etiquetadas)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Enojo y Rechazo lideran en cantidad, pero Alegría y Confianza dominan el alcance total.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px] font-extrabold">
          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900">
            😄 {posPct}% emociones positivas
          </span>
          <span className="rounded-full bg-rose-50 px-2.5 py-1 text-rose-700 ring-1 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-900">
            😠 {negPct}% emociones de fricción
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-center gap-4 lg:grid-cols-12">
        <div className="h-[290px] lg:col-span-7">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
              <PolarGrid stroke="#CBD5E1" strokeOpacity={0.6} />
              <PolarAngleAxis
                dataKey="emotionAxis"
                tick={{ fontSize: 11, fontWeight: 700, fill: '#475569' }}
              />
              <PolarRadiusAxis
                angle={90}
                domain={[0, domainMax]}
                tick={{ fontSize: 9.5, fill: '#64748B' }}
                tickFormatter={(v) => `${v}%`}
              />
              <Radar
                name="Participación (%)"
                dataKey="pct"
                stroke={themeAccent}
                strokeWidth={2.5}
                fill="#0092A4"
                fillOpacity={0.28}
              />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  const p = payload[0]?.payload;
                  return (
                    <div className="rounded-xl border border-white/15 bg-[#1C1229]/95 p-3 text-xs text-white shadow-xl backdrop-blur-md">
                      <div className="flex items-center gap-1.5 font-extrabold text-cyan-200">
                        <span className="text-base">{p?.emoji}</span>
                        <span>{p?.shortLabel}</span>
                      </div>
                      <div className="mt-1 space-y-0.5 text-[11px] tabular-nums">
                        <div>
                          Volumen: <strong>{formatInt(p?.mentions)}</strong> ({p?.pct}%)
                        </div>
                        <div>
                          Alcance: <strong>{formatReach(p?.reach)}</strong>
                        </div>
                      </div>
                    </div>
                  );
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2 lg:col-span-5">
          <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Top emociones por alcance vs. volumen
          </h4>
          {radarData.slice(0, 7).map((em) => (
            <div
              key={em.key}
              className="rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800/50"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-extrabold text-slate-900 dark:text-white">
                  {em.emoji} {em.shortLabel}
                </span>
                <span className="tabular-nums text-[11px] text-slate-600 dark:text-slate-300">
                  <strong>{em.mentions}</strong> ({em.pct}%) ·{' '}
                  <strong className="text-[#0092A4]">{formatReach(em.reach)}</strong> alc.
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: `${Math.min(100, (em.pct / maxPct) * 100)}%`,
                    backgroundColor: em.polarity === 'positive' ? '#059669' : '#E11D48',
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * 6) Matriz de Polaridad por Red Social (con íconos oficiales a color).
 */
export function ChannelPolarityMatrix({ platforms = [] }) {
  if (!platforms.length) return null;

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-4 flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
            Matriz de Polaridad por Plataforma
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            X (Twitter) concentra 26,1% de negatividad; TikTok lidera la tasa positiva (4,6%) y Noticias mantiene 94,8% neutro.
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {platforms.map((p) => {
          const total = p.mentions || 1;
          const posPct = Number(((p.positive / total) * 100).toFixed(1));
          const negPct = Number(((p.negative / total) * 100).toFixed(1));
          const neuPct = Number(Math.max(0, 100 - posPct - negPct).toFixed(1));
          return (
            <div key={p.platform} className="space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <SocialChannelIcon platform={p.platform} className="h-4 w-4" />
                  <span className="font-extrabold text-slate-900 dark:text-white">{p.platform}</span>
                  <span className="text-[11px] text-slate-500">({formatInt(p.mentions)} menc.)</span>
                </div>
                <div className="flex items-center gap-2 text-[11px] font-bold tabular-nums">
                  <span className="text-emerald-600">+{posPct}%</span>
                  <span className="text-slate-400">{neuPct}% neutro</span>
                  <span className="text-rose-600">−{negPct}%</span>
                </div>
              </div>
              <div className="flex h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                {posPct > 0 && (
                  <div
                    className="h-full bg-emerald-500"
                    style={{ width: `${posPct}%` }}
                    title={`Positivo: ${posPct}%`}
                  />
                )}
                {neuPct > 0 && (
                  <div
                    className="h-full bg-slate-300 dark:bg-slate-600"
                    style={{ width: `${neuPct}%` }}
                    title={`Neutral: ${neuPct}%`}
                  />
                )}
                {negPct > 0 && (
                  <div
                    className="h-full bg-rose-500"
                    style={{ width: `${negPct}%` }}
                    title={`Negativo: ${negPct}%`}
                  />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/**
 * 7) Comparativa Visual de los 4 Presidenciables 2027 (Volumen, Alcance y Carga Negativa).
 */
export function PresidentialComparisonChart({ actorStats = {} }) {
  const candidates = [
    { id: 'sandra-torres', name: 'Sandra Torres', party: 'UNE', initials: 'ST', color: '#059669' },
    { id: 'carlos-pineda', name: 'Carlos Pineda', party: 'Servir', initials: 'CP', color: '#D97706' },
    { id: 'nery-ramos', name: 'Nery Ramos', party: 'Firmes', initials: 'NR', color: '#0092A4' },
    { id: 'roberto-arzu', name: 'Roberto Arzú', party: 'Indep.', initials: 'RA', color: '#662B81' },
  ].map((c) => {
    const st = actorStats[c.id] || {};
    return {
      ...c,
      mentions: st.mentions || 0,
      reach: st.reach || 0,
      negative: st.negative || 0,
    };
  });

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-[#E11D48]" />
          <h3 className="font-display text-sm font-extrabold text-slate-900 dark:text-white">
            Comparativa de Exposición · 4 Aspirantes Presidenciales 2027
          </h3>
        </div>
        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
          Paridad de menciones · Mayor negatividad en Carlos Pineda
        </span>
      </div>

      <div className="h-[235px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={candidates} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" opacity={0.35} />
            <XAxis dataKey="name" tick={{ fontSize: 11.5, fontWeight: 700 }} />
            <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
            <YAxis
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => formatReach(v)}
            />
            <Tooltip content={<GlassTooltip reachKeys={['reach']} />} />
            <Bar yAxisId="left" dataKey="mentions" name="Menciones" radius={[8, 8, 0, 0]} maxBarSize={44}>
              {candidates.map((c) => (
                <Cell key={c.id} fill={c.color} />
              ))}
            </Bar>
            <Bar yAxisId="left" dataKey="negative" name="Menciones negativas" fill="#E11D48" radius={[8, 8, 0, 0]} maxBarSize={26} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/**
 * 8) Crónica visual día a día: "¿Qué pasó del 23 al 26 de diciembre?"
 */
export function DailyTimelineStory({ timeline = [] }) {
  if (!timeline.length) return null;

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            <span>Cronología de la coyuntura</span>
          </span>
          <h2 className="mt-1 font-display text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
            ¿Qué pasó día por día desde el 23 de diciembre?
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Evolución real del estallido mediático, los descargos políticos y la conversación en redes durante Navidad.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
        {timeline.map((step, idx) => (
          <div
            key={step.date}
            className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50/75 p-4 dark:border-slate-800 dark:bg-slate-800/50"
          >
            <span className="absolute inset-x-0 top-0 h-1" style={{ backgroundColor: step.color }} />
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="inline-flex rounded-lg px-2.5 py-0.5 text-[11px] font-extrabold text-white"
                  style={{ backgroundColor: step.color }}
                >
                  Día {idx + 1} · {step.dateLabel}
                </span>
                <span className="text-[11px] font-extrabold tabular-nums text-slate-700 dark:text-slate-200">
                  {formatInt(step.mentions)} menc.
                </span>
              </div>
              <h3 className="mt-2.5 text-sm font-extrabold text-slate-900 dark:text-white">
                {step.headline}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {step.summary}
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-slate-200/70 pt-2 text-[10.5px] font-bold tabular-nums text-slate-500 dark:border-slate-700/70 dark:text-slate-400">
              <span>Alcance: {formatReach(step.reach)}</span>
              <span className="text-slate-700 dark:text-slate-200">{step.driverTag}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * 9) Bloque cara a cara: Narrativa Periodística vs. Conversación Ciudadana en Redes.
 */
export function MediaVsStreetComparison({ comparison = null }) {
  if (!comparison) return null;

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
          <span>Brecha de discurso</span>
        </span>
        <h2 className="mt-1 font-display text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
          Qué titulan los medios vs. qué comenta la calle en redes
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Contraste directo entre la agenda periodística formal y la reacción espontánea en plataformas sociales.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Press column */}
        <div className="rounded-2xl border border-purple-200/80 bg-purple-50/40 p-4 dark:border-purple-900/50 dark:bg-purple-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#662B81]/15">
                <SocialChannelIcon platform="Noticias" className="h-4 w-4" />
              </span>
              <div>
                <h3 className="text-sm font-extrabold text-[#662B81] dark:text-purple-200">
                  {comparison.media.title}
                </h3>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {comparison.media.metrics}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-extrabold text-slate-700 ring-1 ring-purple-200 dark:bg-slate-900 dark:text-purple-200 dark:ring-purple-800">
              {comparison.media.toneBadge}
            </span>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
            {comparison.media.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#662B81]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Street / Social column */}
        <div className="rounded-2xl border border-cyan-200/80 bg-cyan-50/40 p-4 dark:border-cyan-900/50 dark:bg-cyan-950/20">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-1">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white shadow-2xs ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                  <SocialChannelIcon platform="TikTok" className="h-4 w-4" />
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white shadow-2xs ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                  <SocialChannelIcon platform="X (Twitter)" className="h-3.5 w-3.5" />
                </span>
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#0092A4] dark:text-cyan-300">
                  {comparison.street.title}
                </h3>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {comparison.street.metrics}
                </p>
              </div>
            </div>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10.5px] font-extrabold text-rose-700 ring-1 ring-rose-200 dark:bg-slate-900 dark:text-rose-300 dark:ring-rose-800">
              {comparison.street.toneBadge}
            </span>
          </div>
          <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
            {comparison.street.bullets.map((b, i) => (
              <li key={i} className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0092A4]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Bottom strategic takeaway */}
      <div className="mt-4 rounded-2xl border border-slate-200/80 bg-slate-50 px-4 py-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-200">
        <strong className="text-[#662B81] dark:text-purple-300">Conclusión clave: </strong>
        {comparison.takeaway}
      </div>
    </section>
  );
}

/**
 * 10) Gráfico Mejorado y Más Diciente de las 6 Narrativas:
 * Combina Menciones + % del universo + Alcance + Contraste de Peso (Anticorrupción/Narco vs Injerencia/Pruebas)
 * e incluye selección interactiva con el hallazgo y cita real.
 */
export function NarrativesImpactInfographic({ narratives = [] }) {
  const [selectedId, setSelectedId] = useState(narratives[0]?.id || 'elecciones2027');
  if (!narratives.length) return null;

  const activeNar = narratives.find((n) => n.id === selectedId) || narratives[0];
  const maxMentions = Math.max(...narratives.map((n) => n.mentions || 0), 1);

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#662B81] dark:bg-purple-950/60 dark:text-purple-200">
            <span>Mapa de Narrativas</span>
          </span>
          <h2 className="mt-1 font-display text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
            Qué marcos narrativos ganan la conversación (Menciones, % y Alcance)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Toca cualquier narrativa para ver su alcance estimado, carga crítica y evidencia en redes.
          </p>
        </div>

        {/* High-impact ratio callout badges */}
        <div className="flex flex-wrap gap-2 text-[11px] font-extrabold">
          <span className="rounded-xl bg-emerald-50 px-3 py-1.5 text-emerald-700 ring-1 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-900">
            Narcopolítica supera 4,8× a Injerencia
          </span>
          <span className="rounded-xl bg-amber-50 px-3 py-1.5 text-amber-800 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:ring-amber-900">
            6 de cada 10 menciones lo leen en clave 2027
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Dual-metric interactive bar list */}
        <div className="space-y-2.5 lg:col-span-7">
          {narratives.map((n) => {
            const isSel = activeNar?.id === n.id;
            const widthPct = Math.max(8, (n.mentions / maxMentions) * 100);
            const negRate = n.mentions > 0 ? Number(((n.negative / n.mentions) * 100).toFixed(1)) : 0;
            return (
              <button
                key={n.id}
                type="button"
                onClick={() => setSelectedId(n.id)}
                onMouseEnter={() => setSelectedId(n.id)}
                className={`w-full rounded-2xl border p-3 text-left transition ${
                  isSel
                    ? 'border-[#662B81]/45 bg-slate-50 shadow-xs dark:border-purple-500/50 dark:bg-slate-800'
                    : 'border-slate-200/70 bg-white hover:bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/50'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 shrink-0 rounded-full"
                      style={{ backgroundColor: n.color }}
                    />
                    <span className="font-extrabold text-slate-900 dark:text-white">{n.name}</span>
                  </div>
                  <div className="flex items-center gap-2.5 tabular-nums">
                    <span className="font-extrabold text-slate-900 dark:text-white">
                      {formatInt(n.mentions)}{' '}
                      <span className="font-semibold text-slate-500">({n.sharePct}%)</span>
                    </span>
                    <span className="rounded-md bg-[#0092A4]/12 px-2 py-0.5 text-[10.5px] font-extrabold text-[#0092A4]">
                      {formatReach(n.reach)} alc.
                    </span>
                    <span className="text-[10.5px] font-bold text-rose-600">−{negRate}%</span>
                  </div>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-200/70 dark:bg-slate-700">
                  <div
                    className="h-full rounded-full transition-all"
                    style={{ width: `${widthPct}%`, backgroundColor: n.color }}
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Dynamic Narrative Detail Spotlight */}
        {activeNar && (
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-slate-50/85 p-4 dark:border-slate-800 dark:bg-slate-800/60 lg:col-span-5">
            <div>
              <span
                className="inline-flex rounded-lg px-2.5 py-0.5 text-[10.5px] font-extrabold uppercase tracking-wider text-white"
                style={{ backgroundColor: activeNar.color }}
              >
                {activeNar.shortName} · {activeNar.sharePct}% del universo
              </span>
              <h3 className="mt-2 font-display text-base font-extrabold text-slate-900 dark:text-white">
                {activeNar.name}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {activeNar.question}
              </p>

              <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
                <div className="rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-900">
                  <div className="text-base font-extrabold text-slate-900 dark:text-white">
                    {formatInt(activeNar.mentions)}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500">Menciones</div>
                </div>
                <div className="rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-900">
                  <div className="text-base font-extrabold text-[#0092A4]">
                    {formatReach(activeNar.reach)}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500">Alcance</div>
                </div>
                <div className="rounded-xl bg-white p-2.5 shadow-2xs dark:bg-slate-900">
                  <div className="text-base font-extrabold text-rose-600">
                    {formatInt(activeNar.negative)}
                  </div>
                  <div className="text-[10px] font-semibold text-slate-500">Críticas (−)</div>
                </div>
              </div>
            </div>

            {activeNar.sampleQuote && (
              <blockquote
                className="mt-4 rounded-xl border-l-3 bg-white p-3 text-xs leading-relaxed text-slate-700 shadow-2xs dark:bg-slate-900 dark:text-slate-200"
                style={{ borderColor: activeNar.color }}
              >
                “{activeNar.sampleQuote.text}”
                <div className="mt-1.5 text-[11px] font-extrabold text-slate-900 dark:text-white">
                  — {activeNar.sampleQuote.author}
                </div>
              </blockquote>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/**
 * 11) Gráfico de Dispersión (Menciones vs. Alcance) de los 20 Actores Señalados.
 * Agrupa visualmente los 4 clústeres reales: Presidenciables 2027, Diputados clave,
 * Bloque distrital/municipal y Actores de baja exposición.
 */
export function Sanctioned20ScatterChart({ actorStats = {}, onSelectActor }) {
  const points = useMemo(() => {
    return SANCTIONED_ACTORS.map((a) => {
      const st = actorStats[a.id] || {};
      const color =
        a.category === 'Presidenciable 2027'
          ? '#E11D48'
          : a.category === 'Diputado'
          ? '#662B81'
          : '#0092A4';
      return {
        id: a.id,
        name: a.shortName,
        fullName: a.name,
        category: a.category,
        party: a.party,
        department: a.department,
        mentions: st.mentions || 0,
        reach: st.reach || 0,
        reachM: Number(((st.reach || 0) / 1_000_000).toFixed(2)),
        negative: st.negative || 0,
        bubbleSize: Math.max(70, (st.negative || 1) * 18 + 60),
        color,
      };
    });
  }, [actorStats]);

  const presPoints = points.filter((p) => p.category === 'Presidenciable 2027');
  const dipPoints = points.filter((p) => p.category === 'Diputado');
  const locPoints = points.filter((p) => p.category === 'Alcalde / Actor local');

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
            <span>Mapa de Exposición · 20 Señalados</span>
          </span>
          <h2 className="mt-1 font-display text-base font-extrabold text-slate-900 dark:text-white sm:text-lg">
            Los 20 Actores Señalados: Menciones vs. Alcance Estimado
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Cada burbuja representa a una de las 20 personas del listado (tamaño proporcional a carga negativa). Pasa el cursor o haz clic para ver su ficha.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-2.5 py-1 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            <span className="h-2.5 w-2.5 rounded-full bg-[#E11D48]" />
            Presidenciables (4)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 px-2.5 py-1 text-[#662B81] dark:bg-purple-950/50 dark:text-purple-200">
            <span className="h-2.5 w-2.5 rounded-full bg-[#662B81]" />
            Diputados (8)
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-[#0092A4] dark:bg-teal-950/50 dark:text-teal-300">
            <span className="h-2.5 w-2.5 rounded-full bg-[#0092A4]" />
            Alcaldes / Locales (8)
          </span>
        </div>
      </div>

      <div className="h-[340px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ top: 18, right: 26, bottom: 14, left: 6 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#CBD5E1" opacity={0.4} />
            <XAxis
              type="number"
              dataKey="mentions"
              name="Menciones"
              domain={[0, 310]}
              tick={{ fontSize: 11, fontWeight: 600 }}
              label={{ value: 'Menciones (23–26 dic)', position: 'insideBottom', offset: -6, fontSize: 11, fill: '#64748B' }}
            />
            <YAxis
              type="number"
              dataKey="reach"
              name="Alcance"
              domain={[0, 3800000]}
              tick={{ fontSize: 11 }}
              tickFormatter={(v) => formatReach(v)}
            />
            <ZAxis type="number" dataKey="bubbleSize" range={[90, 420]} />
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0]?.payload;
                return (
                  <div className="rounded-xl border border-white/15 bg-[#1C1229]/95 p-3 text-xs text-white shadow-xl backdrop-blur-md">
                    <div className="font-extrabold text-cyan-200">{p?.fullName}</div>
                    <div className="text-[10.5px] text-purple-200">
                      {p?.category} · {p?.party} ({p?.department})
                    </div>
                    <div className="mt-1.5 space-y-0.5 text-[11px] tabular-nums">
                      <div>Menciones: <strong>{formatInt(p?.mentions)}</strong></div>
                      <div>Alcance estimado: <strong>{formatReach(p?.reach)}</strong></div>
                      <div>Carga negativa: <strong className="text-rose-300">{formatInt(p?.negative)} menc.</strong></div>
                    </div>
                  </div>
                );
              }}
            />
            <Scatter
              name="Presidenciables (4)"
              data={presPoints}
              fill="#E11D48"
              fillOpacity={0.85}
              onClick={(node) => onSelectActor && onSelectActor(node?.name)}
              cursor="pointer"
            >
              <LabelList
                dataKey="name"
                position="top"
                offset={8}
                style={{ fontSize: 10.5, fontWeight: 800, fill: '#E11D48' }}
              />
            </Scatter>
            <Scatter
              name="Diputados (8)"
              data={dipPoints}
              fill="#662B81"
              fillOpacity={0.82}
              onClick={(node) => onSelectActor && onSelectActor(node?.name)}
              cursor="pointer"
            />
            <Scatter
              name="Alcaldes / Locales (8)"
              data={locPoints}
              fill="#0092A4"
              fillOpacity={0.82}
              onClick={(node) => onSelectActor && onSelectActor(node?.name)}
              cursor="pointer"
            />
          </ScatterChart>
        </ResponsiveContainer>
      </div>

      {/* 3-Cluster Executive Reading Strip */}
      <div className="mt-4 grid grid-cols-1 gap-2.5 text-xs md:grid-cols-3">
        <div className="rounded-xl border border-rose-200/70 bg-rose-50/45 p-3 dark:border-rose-900/50 dark:bg-rose-950/20">
          <div className="font-extrabold text-rose-700 dark:text-rose-300">Nivel 1 · Presidenciables (246–286 menc.)</div>
          <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
            Torres (286), Pineda (281), Ramos (266 · mayor alcance 3,40 M) y Arzú (246) concentran el foco nacional.
          </p>
        </div>
        <div className="rounded-xl border border-purple-200/70 bg-purple-50/45 p-3 dark:border-purple-900/50 dark:bg-purple-950/20">
          <div className="font-extrabold text-[#662B81] dark:text-purple-300">Nivel 2 · Diputados visibles (113–130 menc.)</div>
          <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
            Luis Aguirre (130), Esduin Javier “Tres Kiebres” (118 · 1,75 M alc.) y José Inés Castillo (113).
          </p>
        </div>
        <div className="rounded-xl border border-teal-200/70 bg-teal-50/45 p-3 dark:border-teal-900/50 dark:bg-teal-950/20">
          <div className="font-extrabold text-[#0092A4]">Nivel 3 · Bloque distrital y local (11–85 menc.)</div>
          <p className="mt-0.5 text-[11px] text-slate-600 dark:text-slate-300">
            11 perfiles se agrupan entre 66–85 menciones (~700–860 mil alc.); Miguel Jordán (19) y Sofía Hernández (11) quedan rezagados.
          </p>
        </div>
      </div>
    </section>
  );
}


