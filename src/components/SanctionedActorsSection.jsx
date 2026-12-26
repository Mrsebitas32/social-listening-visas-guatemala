import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  MapPin,
  MessageSquareQuote,
  Search,
  ShieldAlert,
  UserCheck,
  Users,
} from 'lucide-react';
import { SANCTIONED_ACTORS } from '../data/visasDomain';

function fmtInt(n) {
  return new Intl.NumberFormat('es-GT').format(Math.round(Number(n) || 0));
}

function fmtReach(n) {
  const v = Number(n) || 0;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2).replace('.', ',')} M`;
  if (v >= 1_000) return `${(v / 1_000).toFixed(1).replace('.', ',')} mil`;
  return fmtInt(v);
}

export default function SanctionedActorsSection({
  actorStats = {},
  compact = false,
  onSelectActorInExplorer = null,
}) {
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const enrichedActors = useMemo(() => {
    return SANCTIONED_ACTORS.map((actor) => {
      const st = actorStats[actor.id] || {};
      return {
        ...actor,
        mentions: st.mentions || 0,
        reach: st.reach || 0,
        positive: st.positive || 0,
        negative: st.negative || 0,
        neutral: st.neutral || 0,
        topNarrative: st.topNarrative || 'Por clasificar con data',
      };
    });
  }, [actorStats]);

  const presidential = useMemo(
    () => enrichedActors.filter((a) => a.featured),
    [enrichedActors]
  );

  const filteredTable = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedActors
      .filter((a) => {
        if (categoryFilter === 'PRES') return a.category === 'Presidenciable 2027';
        if (categoryFilter === 'DIP') return a.category === 'Diputado';
        if (categoryFilter === 'LOC') return a.category === 'Alcalde / Actor local';
        return true;
      })
      .filter((a) => {
        if (!q) return true;
        return (
          a.name.toLowerCase().includes(q) ||
          a.party.toLowerCase().includes(q) ||
          a.department.toLowerCase().includes(q) ||
          a.role.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.mentions - a.mentions);
  }, [enrichedActors, categoryFilter, search]);

  const departmentCounts = useMemo(() => {
    const map = {};
    enrichedActors.forEach((a) => {
      const key = a.department || 'Local';
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map)
      .filter(([dep]) => dep !== 'Nacional' && dep !== 'Lista Nacional' && dep !== 'Local')
      .sort((a, b) => b[1] - a[1]);
  }, [enrichedActors]);

  return (
    <div className="space-y-5">
      {/* Legal / editorial caveat */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-100">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="leading-relaxed">
          <strong>Distinción metodológica clave:</strong> La revocación o restricción de visa es una{' '}
          <strong>decisión administrativa soberana de Estados Unidos</strong>; el comunicado del 23 de
          diciembre no publica expedientes individuales ni equivale por sí solo a una condena judicial.
          Este tablero contrasta la <strong>posición de Washington</strong>, las{' '}
          <strong>respuestas oficiales de los señalados</strong> y la <strong>conversación digital</strong>.
        </p>
      </div>

      {/* Spotlight: 4 Presidenciables 2027 */}
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-extrabold text-[#292035] dark:text-slate-100">
            <ShieldAlert className="h-4 w-4 text-[#E11D48]" />
            <span>Cuatro aspirantes presidenciales 2027 en el listado</span>
          </h3>
          <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
            Foco electoral 2027
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {presidential.map((actor) => {
            const totalS = actor.positive + actor.negative + actor.neutral;
            const negPct = totalS > 0 ? Math.round((actor.negative / totalS) * 100) : 0;
            const posPct = totalS > 0 ? Math.round((actor.positive / totalS) * 100) : 0;
            return (
              <div
                key={actor.id}
                className="flex flex-col justify-between rounded-2xl border border-[#E5E0EB] bg-white p-4 shadow-xs transition hover:border-[#682C7C]/40 dark:border-slate-800 dark:bg-slate-900/80"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center rounded-md bg-[#682C7C]/10 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#682C7C] dark:bg-purple-900/40 dark:text-purple-200">
                        {actor.party}
                      </span>
                      <h4 className="mt-1 text-base font-extrabold text-[#292035] dark:text-white">
                        {actor.name}
                      </h4>
                      <p className="text-[11px] text-[#635C72] dark:text-slate-400">{actor.role}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-lg font-extrabold tabular-nums text-[#682C7C] dark:text-purple-300">
                        {fmtInt(actor.mentions)}
                      </div>
                      <div className="text-[10px] font-semibold uppercase tracking-wide text-[#635C72] dark:text-slate-400">
                        menciones
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 rounded-xl bg-[#F7F6FA] p-3 text-xs leading-relaxed text-[#292035] dark:bg-slate-800/70 dark:text-slate-200">
                    <div className="mb-1 flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#008991]">
                      <MessageSquareQuote className="h-3.5 w-3.5" />
                      <span>Respuesta registrada · {actor.responseStatus}</span>
                    </div>
                    <p>{actor.officialResponse}</p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#E5E0EB]/80 pt-2.5 text-[11px] dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-2 text-[#635C72] dark:text-slate-400">
                    <span>
                      Alcance: <strong className="text-[#292035] dark:text-slate-100">{fmtReach(actor.reach)}</strong>
                    </span>
                    {totalS > 0 && (
                      <span>
                        Tono digital:{' '}
                        <strong className="text-emerald-600">+{posPct}%</strong> /{' '}
                        <strong className="text-rose-600">−{negPct}%</strong>
                      </span>
                    )}
                  </div>
                  {onSelectActorInExplorer && (
                    <button
                      type="button"
                      onClick={() => onSelectActorInExplorer(actor.shortName)}
                      className="rounded-lg bg-[#682C7C]/10 px-2.5 py-1 text-[11px] font-bold text-[#682C7C] transition hover:bg-[#682C7C] hover:text-white"
                    >
                      Ver menciones
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Territorial footprint chips */}
      <div className="rounded-2xl border border-[#E5E0EB] bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <h4 className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#292035] dark:text-slate-200">
            <MapPin className="h-4 w-4 text-[#008991]" />
            <span>Huella territorial de diputados y figuras locales en el listado (20 personas)</span>
          </h4>
          <span className="text-[11px] text-[#635C72] dark:text-slate-400">
            4 presidenciables · 8 diputados · 8 alcaldes / actores locales
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          {departmentCounts.map(([dep, count]) => (
            <span
              key={dep}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F6FA] px-3 py-1 text-xs font-semibold text-[#292035] ring-1 ring-[#E5E0EB] dark:bg-slate-800 dark:text-slate-200 dark:ring-slate-700"
            >
              <span>{dep}</span>
              <span className="rounded-full bg-[#008991]/15 px-1.5 py-0.25 text-[10px] font-extrabold text-[#008991]">
                {count}
              </span>
            </span>
          ))}
        </div>
      </div>

      {/* Full 20-actor table */}
      {!compact && (
        <div className="rounded-2xl border border-[#E5E0EB] bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900/80">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'Todos (20)', icon: Users },
                { id: 'PRES', label: 'Presidenciables (4)', icon: UserCheck },
                { id: 'DIP', label: 'Diputados (8)', icon: Building2 },
                { id: 'LOC', label: 'Alcaldes y Locales (8)', icon: MapPin },
              ].map((btn) => {
                const Icon = btn.icon;
                const active = categoryFilter === btn.id;
                return (
                  <button
                    key={btn.id}
                    type="button"
                    onClick={() => setCategoryFilter(btn.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                      active
                        ? 'bg-[#682C7C] text-white shadow-xs'
                        : 'bg-[#F7F6FA] text-[#635C72] hover:bg-purple-50 hover:text-[#292035] dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{btn.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#635C72]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar nombre, partido o depto..."
                className="w-full rounded-xl border border-[#E5E0EB] bg-[#F7F6FA] py-1.5 pl-8 pr-3 text-xs text-[#292035] outline-none focus:border-[#682C7C] focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#E5E0EB] text-[10px] font-extrabold uppercase tracking-wider text-[#635C72] dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-3">Actor señalado</th>
                  <th className="px-2 py-2.5">Categoría</th>
                  <th className="px-2 py-2.5">Partido / Bloque</th>
                  <th className="px-2 py-2.5">Territorio</th>
                  <th className="px-2 py-2.5 text-right">Menciones</th>
                  <th className="px-2 py-2.5 text-right">Alcance</th>
                  <th className="pl-3 py-2.5">Estatus de reacción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0EB]/70 dark:divide-slate-800/70">
                {filteredTable.map((actor) => (
                  <tr
                    key={actor.id}
                    className="transition hover:bg-[#FAF8FC] dark:hover:bg-slate-800/40"
                  >
                    <td className="py-2.5 pr-3">
                      <div className="font-bold text-[#292035] dark:text-slate-100">{actor.name}</div>
                      <div className="text-[11px] text-[#635C72] dark:text-slate-400">{actor.role}</div>
                    </td>
                    <td className="px-2 py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          actor.category === 'Presidenciable 2027'
                            ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                            : actor.category === 'Diputado'
                            ? 'bg-purple-50 text-[#682C7C] dark:bg-purple-950/50 dark:text-purple-200'
                            : 'bg-teal-50 text-[#008991] dark:bg-teal-950/50 dark:text-teal-300'
                        }`}
                      >
                        {actor.category}
                      </span>
                    </td>
                    <td className="px-2 py-2.5 font-semibold text-[#292035] dark:text-slate-200">
                      {actor.party}
                    </td>
                    <td className="px-2 py-2.5 text-[#635C72] dark:text-slate-400">
                      {actor.department}
                    </td>
                    <td className="px-2 py-2.5 text-right font-extrabold tabular-nums text-[#292035] dark:text-slate-100">
                      {fmtInt(actor.mentions)}
                    </td>
                    <td className="px-2 py-2.5 text-right tabular-nums text-[#635C72] dark:text-slate-300">
                      {fmtReach(actor.reach)}
                    </td>
                    <td className="pl-3 py-2.5 text-[11px] text-[#635C72] dark:text-slate-300">
                      {actor.responseStatus}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
