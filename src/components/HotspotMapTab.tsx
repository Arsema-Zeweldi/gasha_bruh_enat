import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  AlertTriangle,
  CheckCircle2,
  Link2,
  MapPin,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import type {
  HotspotCategory,
  Language,
  LedgerBlock,
  ThreatTriageResult,
  TimeWindow,
} from '../types/gasha';
import { TRANSLATIONS } from '../i18n/translations';
import {
  ADDIS_ZONES,
  appendHotspotReport,
  loadHotspotLedger,
} from '../services/vaultDb';
import { FirstHourActionCard } from './FirstHourActionCard';

interface HotspotMapTabProps {
  lang: Language;
  tier1Paused: boolean;
  liveTriage: ThreatTriageResult;
  onThreatTextUpdate: (text: string) => void;
}

const CATEGORIES: HotspotCategory[] = [
  'Harassment',
  'Stalking',
  'Workplace Abuse',
  'Physical Threat',
];

const TIME_WINDOWS: TimeWindow[] = ['Morning', 'Afternoon', 'Evening', 'Late Night'];

export const HotspotMapTab: React.FC<HotspotMapTabProps> = ({
  lang,
  tier1Paused,
  liveTriage,
  onThreatTextUpdate,
}) => {
  const [blocks, setBlocks] = useState<LedgerBlock[]>([]);
  const [chainValid, setChainValid] = useState(true);

  const [zoneId, setZoneId] = useState('bole');
  const [category, setCategory] = useState<HotspotCategory>('Harassment');
  const [timeWindow, setTimeWindow] = useState<TimeWindow>('Evening');
  const [summary, setSummary] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const t = TRANSLATIONS[lang].hotspotTab;

  const refreshLedger = async () => {
    const res = await loadHotspotLedger();
    setBlocks(res.blocks);
    setChainValid(res.chainValid);
  };

  useEffect(() => {
    void refreshLedger();
  }, []);

  useEffect(() => {
    onThreatTextUpdate(summary);
  }, [summary, onThreatTextUpdate]);

  // Aggregate blocks by Addis Ababa zone
  const zoneStats = useMemo(() => {
    const map = new Map<
      string,
      { count: number; latest: LedgerBlock[]; peakTime: string }
    >();

    for (const z of ADDIS_ZONES) {
      map.set(z.id, { count: 0, latest: [], peakTime: 'Evening' });
    }

    for (const b of blocks) {
      const entry = map.get(b.zoneId);
      if (entry) {
        entry.count += 1;
        entry.latest.push(b);
      }
    }

    for (const [, val] of map) {
      val.latest.sort((a, b) => b.index - a.index);
      const counts: Record<string, number> = {};
      for (const b of val.latest) {
        counts[b.timeWindow] = (counts[b.timeWindow] || 0) + 1;
      }
      const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
      if (top) val.peakTime = top[0];
    }

    return map;
  }, [blocks]);

  // Initialize Leaflet Map centered on Addis Ababa
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [9.0192, 38.765],
      zoom: 12,
      zoomControl: true,
    });

    // Dark-friendly OSM tile layer with offline resilience
    const tileLayer = L.tileLayer(
      'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
      {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 18,
      }
    );
    tileLayer.addTo(map);

    const group = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Re-render color-coded heat zones whenever blocks or language change
  useEffect(() => {
    const group = layerGroupRef.current;
    if (!group) return;
    group.clearLayers();

    for (const zone of ADDIS_ZONES) {
      const stats = zoneStats.get(zone.id);
      const count = stats?.count ?? 0;

      const hasPhysical = stats?.latest.some((b) => b.category === 'Physical Threat');
      const color =
        count >= 2 || hasPhysical
          ? '#ef4444'
          : count === 1
          ? '#f59e0b'
          : '#10b981';

      const circle = L.circle([zone.lat, zone.lng], {
        radius: zone.radiusMeters,
        color,
        weight: 2,
        fillColor: color,
        fillOpacity: count >= 2 ? 0.42 : count === 1 ? 0.3 : 0.16,
      });

      const zoneName = lang === 'am' ? zone.nameAm : zone.nameEn;
      const latestHtml =
        stats && stats.latest.length > 0
          ? stats.latest
              .slice(0, 2)
              .map(
                (b) =>
                  `<div style="margin-top:4px;font-size:11px;border-top:1px solid #cbd5e1;padding-top:4px;"><strong>${b.category}</strong> (${b.timeWindow})<br/>${b.summary}</div>`
              )
              .join('')
          : '<div style="margin-top:4px;font-size:11px;color:#475569;">No recent alerts in this zone.</div>';

      circle.bindPopup(
        `<div style="min-width:210px;color:#0f172a;font-family:system-ui,sans-serif;">
          <strong style="font-size:13px;">${zoneName}</strong>
          <div style="font-size:11px;margin-top:2px;"><strong>${count}</strong> ${t.reportsCount} • Peak: <strong>${stats?.peakTime || '-'}</strong></div>
          ${latestHtml}
        </div>`
      );

      circle.addTo(group);
    }
  }, [zoneStats, lang, t.reportsCount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!summary.trim() || tier1Paused || submitting) return;
    setSubmitting(true);
    try {
      await appendHotspotReport({
        zoneId,
        category,
        timeWindow,
        summary,
      });
      setSummary('');
      await refreshLedger();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-white">{t.title}</h2>
        <p className="mt-1 text-sm text-slate-400">{t.subtitle}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Report Submission Form */}
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-5 lg:col-span-2"
        >
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t.zoneLabel}
            </label>
            <select
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
            >
              {ADDIS_ZONES.map((z) => (
                <option key={z.id} value={z.id}>
                  {lang === 'am' ? z.nameAm : z.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.categoryLabel}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as HotspotCategory)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {t.categories[c]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                {t.timeLabel}
              </label>
              <select
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value as TimeWindow)}
                className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2.5 text-sm text-white focus:border-cyan-500 focus:outline-none"
              >
                {TIME_WINDOWS.map((w) => (
                  <option key={w} value={w}>
                    {t.timeWindows[w]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
              {t.summaryLabel}
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder={t.summaryPlaceholder}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-sm text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={!summary.trim() || tier1Paused || submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-cyan-500 py-3 text-sm font-bold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <MapPin className="h-4 w-4" />
            {t.submitBtn}
          </button>
        </form>

        {/* Interactive Leaflet Hotspot Map */}
        <div className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/90 p-4 lg:col-span-3">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-slate-300">{t.mapHint}</span>
            <div className="flex items-center gap-3 text-[11px] font-medium">
              <span className="flex items-center gap-1 text-rose-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> High Risk
              </span>
              <span className="flex items-center gap-1 text-amber-300">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Moderate
              </span>
              <span className="flex items-center gap-1 text-emerald-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /> Low
              </span>
            </div>
          </div>

          <div
            ref={mapContainerRef}
            className="z-10 h-[360px] w-full overflow-hidden rounded-xl border border-slate-700 bg-slate-800"
          />

          {/* Quick Zone Pills (always usable even when offline without OSM tiles) */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {ADDIS_ZONES.map((z) => {
              const count = zoneStats.get(z.id)?.count ?? 0;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => {
                    mapInstanceRef.current?.setView([z.lat, z.lng], 14);
                    setZoneId(z.id);
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                    count >= 2
                      ? 'border-rose-500/40 bg-rose-950/50 text-rose-200 hover:bg-rose-900/60'
                      : count === 1
                      ? 'border-amber-500/40 bg-amber-950/40 text-amber-200 hover:bg-amber-900/50'
                      : 'border-slate-700 bg-slate-950 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {lang === 'am' ? z.nameAm : z.nameEn} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Tier 2 First Hour Card if typed description matches abuse signals */}
      <FirstHourActionCard triage={liveTriage} lang={lang} />

      {/* Append-Only Hash-Chained Ledger */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
          <h3 className="flex items-center gap-2 text-base font-bold text-white">
            <Link2 className="h-4 w-4 text-cyan-400" />
            {t.ledgerTitle} ({blocks.length})
          </h3>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
              chainValid
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-rose-500/20 text-rose-300'
            }`}
          >
            {chainValid ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <AlertTriangle className="h-4 w-4" />
            )}
            {chainValid ? t.ledgerValid : t.ledgerInvalid}
          </span>
        </div>

        <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto pr-1">
          {[...blocks].reverse().map((b) => {
            const zone = ADDIS_ZONES.find((z) => z.id === b.zoneId);
            return (
              <div
                key={b.index}
                className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono font-bold text-cyan-300">
                      BLOCK #{b.index}
                    </span>
                    <span className="font-semibold text-white">
                      {zone ? (lang === 'am' ? zone.nameAm : zone.nameEn) : b.zoneId}
                    </span>
                    <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] text-amber-300">
                      {b.category} • {b.timeWindow}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-400">{b.timestamp}</span>
                </div>
                <p className="mt-1.5 text-slate-200">{b.summary}</p>
                <div className="mt-2 grid gap-1 font-mono text-[10px] text-slate-500 sm:grid-cols-2">
                  <span className="truncate">
                    <ShieldCheck className="mr-1 inline h-3 w-3 text-emerald-400" />
                    Hash: {b.blockHash}
                  </span>
                  <span className="truncate">
                    <ShieldAlert className="mr-1 inline h-3 w-3 text-slate-400" />
                    Prev: {b.previousHash}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
