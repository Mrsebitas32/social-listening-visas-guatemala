import { formatInt, formatReach } from '../listening/listeningUtils.js';

const PERIOD_LABELS = {
  event23: 'Coyuntura (23–26 dic 2026)',
  '7d': 'Últimos 7 días',
  '30d': 'Últimos 30 días (Línea base + Coyuntura)',
  custom: 'Rango personalizado',
};

const LENS_LABELS = {
  ALL: 'Ecosistema completo',
  EEUU: 'Decisión EE. UU. / Landau',
  NARCO: 'Narcopolítica y Campañas',
  PRES: 'Presidenciables (4)',
  CIUD: 'Voz Ciudadana (Redes)',
};

export const VISAS_PERIOD_OPTIONS = [
  { id: 'event23', label: 'Coyuntura' },
  { id: '7d', label: '7d' },
  { id: '30d', label: '30d' },
];

const asArr = (v) => (Array.isArray(v) ? v : []);

export function buildVisasAiContext({ data, view, activeTab, periodMode, selectedPlatform, selectedLens }) {
  if (!data || !view) return null;

  const flatVoices = Array.isArray(view.citizenVoices)
    ? view.citizenVoices
    : Object.values(view.citizenVoices || {}).flatMap((v) => (Array.isArray(v) ? v : []));
  const quoteSource = flatVoices.length > 0 ? flatVoices : asArr(view.explorerItems);

  const actors = Object.entries(data.actorStats || {})
    .map(([slug, st]) => ({
      slug,
      name: slug
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' '),
      mentions: st.mentions || 0,
      reach: st.reach || 0,
      positive: st.positive || 0,
      negative: st.negative || 0,
    }))
    .sort((a, b) => b.mentions - a.mentions)
    .slice(0, 12);

  return {
    dashboard_type: 'social_listening_visas',
    meta: {
      project: 'Escucha Digital Guatemala · Narcopolítica y Restricciones de Visas',
      last_closed_day: view.rangeEnd || data.meta?.lastCutDate || '2026-12-26',
      note: 'Conversación pública digital orgánica (no equivale a encuesta probabilística; la restricción de visa es administrativa, no sentencia judicial).',
    },
    active_view: {
      tab_label: activeTab === 'details' ? 'Detalle y Tablas' : 'Informe Visual',
      period_label:
        periodMode === 'custom'
          ? `Personalizado (${view.rangeStart} a ${view.rangeEnd})`
          : PERIOD_LABELS[periodMode] || 'Coyuntura (23–26 dic)',
      scope_label: LENS_LABELS[selectedLens] || 'Ecosistema completo',
      selected_platform: selectedPlatform,
      platform_label: selectedPlatform === 'ALL' ? 'Todos los canales (8)' : selectedPlatform,
    },
    summary: {
      mentions: view.mentions,
      reach: view.reach,
      positive: view.positive,
      negative: view.negative,
      neutral: view.neutral,
      positive_pct: view.positivePct,
      negative_pct: view.negativePct,
      neutral_pct: view.neutralPct,
      social_share_pct: view.socialSharePct,
      press_share_pct: view.pressSharePct,
      baseline_mentions_26d: data.kpis?.baselineMentions,
      total_30d_mentions: data.kpis?.total30dMentions,
      total_30d_reach: data.kpis?.total30dReach,
    },
    daily_series: asArr(view.daily).slice(-12).map((d) => ({
      date: d.date,
      mentions: d.mentions,
      reach: d.reach,
      positive: d.positive,
      negative: d.negative,
    })),
    platforms: asArr(view.activePlatforms).slice(0, 8).map((p) => ({
      platform: p.platform,
      mentions: p.mentions,
      reach: p.reach,
      share_pct: p.sharePct,
      negative_rate_pct: p.negativeRatePct,
    })),
    narratives: asArr(view.narratives).slice(0, 6).map((n) => ({
      id: n.id,
      label: n.label || n.name || n.id,
      mentions: n.mentions,
      reach: n.reach,
      share_pct: n.sharePct,
    })),
    emotions: asArr(data.emotions).slice(0, 10).map((e) => ({
      label: e.label,
      mentions: e.mentions,
      reach: e.reach,
      polarity: e.polarity,
    })),
    sanctioned_actors: actors,
    geography: {
      guatemala_pct: data.kpis?.guatemalaSharePct,
      us_pct: data.kpis?.usSharePct,
      international_pct: data.kpis?.internationalSharePct,
      unknown_pct: data.kpis?.unknownOriginSharePct,
    },
    top_authors: asArr(view.topAuthors).slice(0, 10).map((a) => ({
      name: a.name,
      platform: a.platform,
      role: a.role,
      origin: a.origin,
      followers: a.followers,
    })),
    media_vs_street: data.mediaVsStreet || null,
    executive_answers: asArr(data.executiveAnswers).map((x) => ({
      q: x.question,
      headline: x.headline,
      summary: x.summary,
    })),
    key_quotes: quoteSource.slice(0, 8).map((m) => ({
      platform: m.platform,
      author: m.author,
      sentiment: m.sentiment,
      excerpt: String(m.text || m.quote || m.excerpt || '').slice(0, 140),
    })),
  };
}

export function getVisasDomainConfig(activeTab) {
  return {
    trustLine:
      'Cruza menciones, alcance, sentimiento dual, 10 emociones, 6 narrativas, los 20 señalados y la brecha Prensa vs. Redes del corte verificado.',
    featuredPreset: {
      label: 'Generar Infografía Ejecutiva + PDF',
      subtitle: 'Lámina visual lista para cliente con KPIs, gráfico comparativo y descarga PDF / PNG',
      prompt:
        'Genera una infografía ejecutiva visual lista para exportar a PDF y PNG respondiendo qué están diciendo los guatemaltecos sobre las restricciones de visas, cuál es el sentimiento dual real, qué narrativas dominan y qué implica rumbo a 2027.',
    },
    presets: [
      {
        id: 'brief',
        label: 'Sondeo en 60s',
        sub: '5 respuestas clave',
        icon: 'target',
        mode: 'deep',
        accent: 'from-[#662B81] to-[#43195a]',
        prompt:
          'Responde las 5 preguntas clave del sondeo: sentimiento real, qué dicen los guatemaltecos en redes, anticorrupción vs. injerencia, narcotráfico/elecciones 2027 y qué medios o cuentas amplifican más.',
      },
      {
        id: 'sentiment',
        label: 'Sentimiento Dual',
        sub: 'EE. UU. vs. políticos',
        icon: 'flame',
        mode: 'fast',
        accent: 'from-[#008991] to-[#00646b]',
        prompt:
          'Explica la auditoría de sentimiento dual: por qué el tono automático parece neutro y cómo se reparten realmente las emociones (Confianza, Alegría, Enojo, Rechazo) frente a EE. UU. y frente a los 20 políticos.',
      },
      {
        id: 'actors',
        label: '4 Presidenciables',
        sub: 'Volumen, alcance y crisis',
        icon: 'alert',
        mode: 'fast',
        accent: 'from-amber-600 to-orange-600',
        prompt:
          'Compara el impacto reputacional de los 4 presidenciables (Sandra Torres, Carlos Pineda, Nery Ramos y Roberto Arzú), qué descargos les salieron mal y qué significa el retiro de Mario Méndez de la UNE.',
      },
      {
        id: 'plan',
        label: 'Radar 28–31 Dic',
        sub: 'Alertas y vigilancia',
        icon: 'compass',
        mode: 'deep',
        accent: 'from-emerald-600 to-teal-600',
        prompt:
          '¿Qué riesgos concretos debemos vigilar al cierre de la semana post-Navidad (TSE Art. 113, renuncias en partidos, desinformación departamental y eventual segunda ronda de Washington)? Dame un plan de seguimiento.',
      },
    ],
    suggestedQuestions:
      activeTab === 'details'
        ? [
            '¿Qué comentarios reales en Facebook, Instagram, X y TikTok resumen el pulso ciudadano?',
            '¿Cuál es la diferencia exacta entre el encuadre de la prensa y la conversación en redes?',
            '¿Qué cuentas y medios departamentales están amplificando más el tema?',
          ]
        : [
            '¿La gente interpreta las visas como lucha anticorrupción o como injerencia extranjera?',
            'Hazme una infografía con los 4 presidenciables y su alcance para enviar por WhatsApp',
            '¿Por qué subió el alcance el 26 de diciembre pese a que bajaron las menciones?',
          ],
  };
}

export function buildVisasFallbackAnswer(question, context) {
  const s = context?.summary || {};
  const topPlat = context?.platforms?.[0];
  const topNar = context?.narratives?.[0];
  const topActor = context?.sanctioned_actors?.[0];
  return {
    title: 'Síntesis del Sondeo Digital · Visas Guatemala',
    verdict: `El corte activo registra ${formatInt(s.mentions || 0)} menciones y ${formatReach(s.reach || 0)} de alcance potencial. Las redes sociales dominan el ${s.social_share_pct ?? 67.4}% del volumen, con sentimiento dual: respaldo a la medida y rechazo hacia los políticos señalados.`,
    kpis: [
      { label: 'Menciones', value: formatInt(s.mentions || 0), delta: context?.active_view?.period_label, tone: 'neutral' },
      { label: 'Alcance', value: formatReach(s.reach || 0), delta: `${s.social_share_pct ?? 67.4}% en redes`, tone: 'positive' },
      { label: 'Narrativa líder', value: topNar?.label?.slice(0, 22) || 'Elecciones 2027', delta: topNar ? `${topNar.share_pct}%` : undefined, tone: 'neutral' },
      { label: 'Actor #1', value: topActor?.name || 'Sandra Torres', delta: topActor ? `${formatInt(topActor.mentions)} menc.` : undefined, tone: 'negative' },
    ],
    sections: [
      {
        type: 'drivers',
        label: 'Pulso y Canales Dominantes',
        items: [
          `Canal #1 en volumen: ${topPlat?.platform || 'Noticias'} (${formatInt(topPlat?.mentions || 0)} menciones).`,
          `Narrativa principal: ${topNar?.label || 'Elecciones 2027'} (${formatInt(topNar?.mentions || 0)} menciones · ${topNar?.share_pct ?? 0}%).`,
        ],
      },
      {
        type: 'actions',
        label: 'Siguiente Paso Recomendado',
        items: [
          'Vigilar el rebote post-Navidad (28–30 dic) cuando retomen noticieros y bancadas.',
          'Monitorear el debate sobre idoneidad en el TSE (Art. 113) y deslindes partidarios.',
        ],
      },
    ],
    followUps: [
      '¿Qué dicen los guatemaltecos en redes sobre la medida?',
      'Compara a los 4 presidenciables en volumen y alcance',
      'Genera una infografía ejecutiva lista para PDF',
    ],
  };
}
