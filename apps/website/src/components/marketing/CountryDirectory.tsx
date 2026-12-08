'use client';

import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import Link from 'next/link';
import { Opportunity } from '@/lib/types';
import {
  WORLD_MAP_PATHS,
  NUM2CC,
  MARKERS,
  REGIONS,
  COUNTRY_FLAGS,
  COUNTRY_NAME_TO_CC,
} from './worldMapData';
import Eyebrow from './Eyebrow';
import ScrollReveal from './ScrollReveal';
import MobileInfiniteCarousel from './MobileInfiniteCarousel';
import InteractiveGlobalAtlas from './InteractiveGlobalAtlas';
import {
  HiMapPin,
  HiArrowUpRight,
  HiArrowRight,
  HiChevronDown,
  HiChevronUp,
  HiGlobeAmericas,
  HiSparkles,
  HiPlay,
  HiPause,
} from 'react-icons/hi2';

export interface CountryInfo {
  name: string;
  cc: string;
  count: number;
  cities: Set<string>;
  cityCounts: Record<string, number>;
  inds: Set<string>;
}

interface MarkerCluster {
  x: number;
  y: number;
  n: number;
  m: { cc: string; n: number; x: number; y: number }[];
}

const MAPW = 960;
const MAPH = 470;

const CORRIDOR_ARC_PAIRS: readonly [string, string][] = [
  ['US', 'GB'],
  ['US', 'CA'],
  ['GB', 'DE'],
  ['GB', 'AE'],
  ['AE', 'SA'],
  ['KE', 'AE'],
  ['AE', 'SG'],
  ['SG', 'AU'],
  ['IN', 'SG'],
  ['FR', 'GB'],
];

const LAT_LINES = [95, 165, 235, 315, 395] as const;
const LON_LINES = [160, 320, 480, 640, 800] as const;

// Sample fallback countries balanced across global regions when no live listings are passed
const FALLBACK_COUNTRIES: { name: string; cc: string; count: number; cities: string[]; inds: string[] }[] = [
  { name: 'United Arab Emirates', cc: 'AE', count: 12, cities: ['Dubai', 'Abu Dhabi', 'DIFC', 'ADGM'], inds: ['Finance & Wealth', 'Energy & Utilities', 'Digital & Cloud', 'Logistics', 'Real Estate'] },
  { name: 'United Kingdom', cc: 'GB', count: 10, cities: ['London', 'Canary Wharf', 'Mayfair', 'Manchester'], inds: ['Technology', 'Investment Banking', 'Private Equity', 'Legal', 'Consulting'] },
  { name: 'United States', cc: 'US', count: 8, cities: ['New York', 'Austin', 'San Francisco'], inds: ['Technology', 'Financial Services', 'AI & Cloud'] },
  { name: 'Singapore', cc: 'SG', count: 6, cities: ['Singapore'], inds: ['Fintech', 'Technology', 'Banking & Asset Management'] },
  { name: 'Saudi Arabia', cc: 'SA', count: 6, cities: ['Riyadh', 'Jeddah', 'NEOM'], inds: ['Construction & Infrastructure', 'Human Resources', 'Logistics', 'Tech'] },
  { name: 'Germany', cc: 'DE', count: 5, cities: ['Berlin', 'Munich', 'Frankfurt'], inds: ['Technology', 'Manufacturing', 'Automotive'] },
  { name: 'India', cc: 'IN', count: 5, cities: ['Bengaluru', 'Mumbai', 'Gurugram', 'Hyderabad'], inds: ['Marketing', 'Finance', 'Technology', 'Consulting'] },
  { name: 'Canada', cc: 'CA', count: 4, cities: ['Toronto', 'Vancouver'], inds: ['Banking', 'AI & Technology'] },
  { name: 'Qatar', cc: 'QA', count: 3, cities: ['Doha'], inds: ['Finance', 'Hospitality', 'Energy'] },
  { name: 'Kenya', cc: 'KE', count: 3, cities: ['Nairobi'], inds: ['Finance', 'Development Sector', 'AgriTech'] },
  { name: 'Oman', cc: 'OM', count: 2, cities: ['Muscat'], inds: ['Logistics', 'Maritime'] },
];

export default function CountryDirectory({
  opportunities = [],
}: {
  opportunities?: Opportunity[];
}) {
  // Aggregate countries from live opportunities if available, or fallback to prototype sample data
  const countries = useMemo<CountryInfo[]>(() => {
    const buildFallback = () =>
      FALLBACK_COUNTRIES.map((c) => ({
        name: c.name,
        cc: c.cc,
        count: c.count,
        cities: new Set(c.cities),
        cityCounts: Object.fromEntries(c.cities.map((city) => [city, 1])),
        inds: new Set(c.inds),
      }));

    if (!opportunities || opportunities.length === 0) {
      return buildFallback();
    }

    const byCountry: Record<string, CountryInfo> = {};
    opportunities.forEach((o) => {
      const cName = o.country?.trim();
      if (!cName) return;
      const lower = cName.toLowerCase();
      const cc = COUNTRY_NAME_TO_CC[lower] || o.country || '🌐';

      if (!byCountry[cName]) {
        byCountry[cName] = {
          name: cName,
          cc,
          count: 0,
          cities: new Set<string>(),
          cityCounts: {},
          inds: new Set<string>(),
        };
      }
      byCountry[cName].count += 1;
      const loc = o.location?.trim();
      if (loc) {
        byCountry[cName].cities.add(loc);
        byCountry[cName].cityCounts[loc] = (byCountry[cName].cityCounts[loc] || 0) + 1;
      }
      if (o.industry?.trim()) {
        byCountry[cName].inds.add(o.industry.trim());
      }
    });

    const list = Object.values(byCountry);
    if (list.length === 0) {
      return buildFallback();
    }
    return list;
  }, [opportunities]);

  // Derived lists
  const byCC = useMemo(() => {
    return Object.fromEntries(countries.map((c) => [c.cc, c]));
  }, [countries]);

  const sortedTiles = useMemo(() => {
    // Reverse alphabetical (Z-A) sort across orbit pills, overview summary, and country directory cards
    return [...countries].sort((a, b) => b.name.localeCompare(a.name));
  }, [countries]);

  const globeCountries = useMemo(
    () => sortedTiles.map((c) => ({ cc: c.cc, name: c.name, count: c.count })),
    [sortedTiles],
  );

  const [showAll, setShowAll] = useState(false);
  const [openLocationCC, setOpenLocationCC] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'globe' | 'flat'>('globe');
  const [autoSpin, setAutoSpin] = useState(true);
  const [selectedCC, setSelectedCC] = useState<string | null>(null);
  const [globeTarget, setGlobeTarget] = useState<{
    cc?: string;
    ccs?: string[];
    lonDeg?: number;
    latDeg?: number;
    nonce: number;
  } | null>(null);
  const visibleTiles = useMemo(() => {
    return showAll ? sortedTiles : sortedTiles.slice(0, 6);
  }, [showAll, sortedTiles]);

  const activeCorridorArcs = useMemo(() => {
    return CORRIDOR_ARC_PAIRS.filter(([a, b]) => byCC[a] && byCC[b] && MARKERS[a] && MARKERS[b]).map(
      ([a, b]) => {
        const [x1, y1] = MARKERS[a];
        const [x2, y2] = MARKERS[b];
        const mx = (x1 + x2) / 2;
        const dist = Math.hypot(x2 - x1, y2 - y1);
        const arcLift = Math.min(72, Math.max(18, dist * 0.24));
        const my = Math.min(y1, y2) - arcLift;
        return {
          key: `${a}-${b}`,
          from: a,
          to: b,
          d: `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`,
        };
      },
    );
  }, [byCC]);

  useEffect(() => {
    if (!openLocationCC) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target?.closest('[data-country-location-dropdown]')) {
        setOpenLocationCC(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [openLocationCC]);

  const totalLiveRoles = useMemo(() => countries.reduce((s, c) => s + c.count, 0), [countries]);
  const totalCities = useMemo(() => countries.reduce((s, c) => s + c.cities.size, 0), [countries]);
  const maxCount = useMemo(() => Math.max(1, ...countries.map((c) => c.count)), [countries]);

  // Map state
  const [viewBox, setViewBox] = useState({ x: 0, y: 0, w: MAPW, h: MAPH });
  const [mapRegion, setMapRegion] = useState('World');
  const [highlightedCC, setHighlightedCC] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ text: string; x: number; y: number } | null>(null);
  const [popup, setPopup] = useState<{
    cc: string;
    name: string;
    count: number;
    cities: string[];
    inds: string[];
    x: number;
    y: number;
  } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [svgWidth, setSvgWidth] = useState(900);
  const dragRef = useRef<{ isDown: boolean; x: number; y: number; vx: number; vy: number; moved: boolean }>({
    isDown: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    moved: false,
  });
  const animRef = useRef<number | null>(null);

  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const updateWidth = () => {
      if (el.clientWidth > 0) setSvgWidth(el.clientWidth);
    };
    updateWidth();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(updateWidth);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Region tabs with counts
  const availableRegions = useMemo(() => {
    const list: [string, string[]][] = [['World', countries.map((c) => c.cc)]];
    REGIONS.forEach(([n, ccs]) => {
      const activeInReg = ccs.filter((cc) => byCC[cc]);
      if (activeInReg.length > 0) {
        list.push([n, activeInReg]);
      }
    });
    return list;
  }, [countries, byCC]);

  // Marker clustering
  const markerClusters = useMemo<MarkerCluster[]>(() => {
    const k = Math.min(2.4, Math.max(1, 760 / svgWidth));
    const z = MAPW / viewBox.w / k;
    const thr = 24 / z;

    const pts = countries
      .filter((c) => MARKERS[c.cc])
      .map((c) => ({
        cc: c.cc,
        n: c.count,
        x: MARKERS[c.cc][0],
        y: MARKERS[c.cc][1],
      }))
      .sort((a, b) => b.n - a.n);

    const clusters: MarkerCluster[] = [];
    for (const p of pts) {
      const hit = clusters.find((c) => Math.hypot(c.x - p.x, c.y - p.y) < thr);
      if (hit) {
        hit.m.push(p);
        hit.n += p.n;
      } else {
        clusters.push({ x: p.x, y: p.y, n: p.n, m: [p] });
      }
    }
    return clusters;
  }, [countries, viewBox.w]);

  // ViewBox animation
  const animateViewBox = useCallback((target: { x: number; y: number; w: number; h: number }, done?: () => void) => {
    if (animRef.current) cancelAnimationFrame(animRef.current);
    const start = { ...viewBox };
    const startTime = performance.now();
    const duration = 650;

    const step = (now: number) => {
      const progress = Math.min(1, (now - startTime) / duration);
      // ease-in-out cubic
      const ease = progress < 0.5 ? 4 * progress * progress * progress : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      const current = {
        x: start.x + (target.x - start.x) * ease,
        y: start.y + (target.y - start.y) * ease,
        w: start.w + (target.w - start.w) * ease,
        h: start.h + (target.h - start.h) * ease,
      };
      setViewBox(current);
      if (progress < 1) {
        animRef.current = requestAnimationFrame(step);
      } else if (done) {
        done();
      }
    };
    animRef.current = requestAnimationFrame(step);
  }, [viewBox]);

  const clampViewBox = useCallback((t: { x: number; y: number; w: number; h: number }) => {
    const w = Math.min(MAPW, Math.max(90, t.w));
    const h = (w * MAPH) / MAPW;
    const x = Math.min(MAPW - w, Math.max(0, t.x));
    const y = Math.min(MAPH - h, Math.max(0, t.y));
    return { x, y, w, h };
  }, []);

  const zoomToCountries = useCallback((ccs: string[], done?: () => void) => {
    const pts = ccs.map((cc) => MARKERS[cc]).filter(Boolean);
    if (!pts.length) return;
    const xs = pts.map((p) => p[0]);
    const ys = pts.map((p) => p[1]);
    const pad = 45;
    let w = Math.max(Math.max(...xs) - Math.min(...xs) + pad * 2, 150);
    let h = (w * MAPH) / MAPW;
    const hNeed = Math.max(...ys) - Math.min(...ys) + pad * 2;
    if (h < hNeed) {
      h = hNeed;
      w = (h * MAPW) / MAPH;
    }
    const cx = (Math.max(...xs) + Math.min(...xs)) / 2;
    const cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    animateViewBox(clampViewBox({ x: cx - w / 2, y: cy - h / 2, w, h }), done);
  }, [animateViewBox, clampViewBox]);

  const zoomBy = useCallback((factor: number) => {
    const cx = viewBox.x + viewBox.w / 2;
    const cy = viewBox.y + viewBox.h / 2;
    const w = viewBox.w / factor;
    animateViewBox(clampViewBox({ x: cx - w / 2, y: cy - (w * MAPH) / MAPW / 2, w, h: (w * MAPH) / MAPW }));
  }, [viewBox, animateViewBox, clampViewBox]);

  const resetMap = useCallback(() => {
    setMapRegion('World');
    setPopup(null);
    setSelectedCC(null);
    setHighlightedCC(null);
    setAutoSpin(true);
    animateViewBox({ x: 0, y: 0, w: MAPW, h: MAPH });
    setGlobeTarget({ lonDeg: 10, latDeg: 20, nonce: Date.now() });
  }, [animateViewBox]);

  const handleRegionClick = (regionName: string, ccs: string[]) => {
    setPopup(null);
    setMapRegion(regionName);
    setSelectedCC(null);
    setHighlightedCC(null);
    if (regionName === 'World') {
      setAutoSpin(true);
      animateViewBox({ x: 0, y: 0, w: MAPW, h: MAPH });
      setGlobeTarget({ lonDeg: 10, latDeg: 20, nonce: Date.now() });
    } else {
      // Pause ambient drift so the globe spins directly onto the filtered region and stays centered there
      setAutoSpin(false);
      zoomToCountries(ccs);
      setGlobeTarget({ ccs, nonce: Date.now() });
    }
  };

  const showPopupForCountry = useCallback((cc: string, _clientX?: number, _clientY?: number) => {
    const c = byCC[cc];
    if (!c) return;
    setSelectedCC(cc);
    setHighlightedCC(cc);
    setPopup({
      cc,
      name: c.name,
      count: c.count,
      cities: Array.from(c.cities),
      inds: Array.from(c.inds).slice(0, 4),
      x: 0,
      y: 0,
    });
  }, [byCC]);

  const focusCountry = useCallback((cc: string) => {
    setMapRegion('');
    setAutoSpin(false);
    showPopupForCountry(cc);
    zoomToCountries([cc]);
    setGlobeTarget({ cc, nonce: Date.now() });
  }, [zoomToCountries, showPopupForCountry]);

  const activeFilteredCCs = useMemo<string[] | null>(() => {
    if (selectedCC) return [selectedCC];
    if (mapRegion && mapRegion !== 'World') {
      const reg = availableRegions.find(([n]) => n === mapRegion);
      return reg ? reg[1] : null;
    }
    return null;
  }, [selectedCC, mapRegion, availableRegions]);

  const featuredCountry = useMemo(() => {
    if (selectedCC && byCC[selectedCC]) return byCC[selectedCC];
    return null;
  }, [selectedCC, byCC]);

  const activeRegionSummary = useMemo(() => {
    const regionEntry = availableRegions.find(([name]) => name === mapRegion);
    const activeCountries = regionEntry
      ? sortedTiles.filter((c) => regionEntry[1].includes(c.cc))
      : sortedTiles;
    const roles = activeCountries.reduce((acc, c) => acc + c.count, 0);
    const cities = activeCountries.reduce((acc, c) => acc + c.cities.size, 0);
    const topIndustries = Array.from(
      new Set(activeCountries.flatMap((c) => Array.from(c.inds))),
    ).slice(0, 4);
    const topCities = activeCountries
      .flatMap((c) =>
        Array.from(c.cities).slice(0, 1).map((city) => ({ city, country: c.name, cc: c.cc })),
      )
      .slice(0, 5);
    return {
      label: mapRegion && mapRegion !== 'World' ? `${mapRegion} Network` : 'Global Talent Network',
      isRegionFiltered: Boolean(mapRegion && mapRegion !== 'World'),
      roles,
      countryCount: activeCountries.length,
      cities,
      topIndustries,
      topCities,
    };
  }, [availableRegions, mapRegion, sortedTiles]);

  // Pointer drag for panning
  const handlePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.mappop, .mzoom')) return;
    dragRef.current = {
      isDown: true,
      x: e.clientX,
      y: e.clientY,
      vx: viewBox.x,
      vy: viewBox.y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (drag.isDown) {
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) {
        drag.moved = true;
      }
      if (drag.moved && viewBox.w < MAPW && svgRef.current) {
        const k = viewBox.w / svgRef.current.getBoundingClientRect().width;
        setViewBox(clampViewBox({
          x: drag.vx - dx * k,
          y: drag.vy - dy * k,
          w: viewBox.w,
          h: viewBox.h,
        }));
      }
    }
  };

  const handlePointerUp = () => {
    dragRef.current.isDown = false;
  };

  return (
    <section id="countries" className="relative py-6 sm:py-7 bg-white dark:bg-[#0C1E38]">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-5">
        {/* Section Header (.center) */}
        <ScrollReveal className="text-center">
          <Eyebrow>
            Explore opportunities by country
          </Eyebrow>
          <h2 className="font-['Poppins',system-ui,sans-serif] font-bold text-[clamp(1.7rem,3.4vw,2.5rem)] text-[#061B36] dark:text-white leading-[1.15] tracking-[-0.02em] mb-2">
            Where the opportunities are right now
          </h2>
          <p className="text-[#5B6479] dark:text-[#AEB9D6] max-w-[640px] text-[1.05rem] leading-[1.55] mx-auto">
            Updates automatically as roles publish or expire—every listed country has active
            openings.
          </p>
        </ScrollReveal>

        {/* 3D Orbital Globe & Editorial Showcase Stage (#mapBox) — Gravitas Brand Palette */}
        <ScrollReveal direction="scale" delay={80}>
        <div
          className="relative mt-[30px] rounded-[28px] overflow-hidden max-w-full border border-[#E5DEC9] bg-gradient-to-br from-[#FCFBF7] via-white to-[#F5EFE2] text-[#061B36] shadow-[0_28px_70px_-28px_rgba(6,27,54,0.16)] dark:border-[#D6952F]/25 dark:from-[#07152B] dark:via-[#0C1E38] dark:to-[#071326] dark:text-white dark:shadow-[0_36px_80px_-28px_rgba(0,0,0,0.65)]"
          id="mapBox"
        >
          {/* Signature Brand Gold Hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none h-[2.5px] w-full bg-gradient-to-r from-[#061B36] via-[#D6952F] to-[#F0C27B]"
          />

          <div className="p-5 sm:p-7 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-8 items-start">
              {/* LEFT DECK: LIVE TELEMETRY, VIEW SWITCHER, REGION ORBIT & SPOTLIGHT */}
              <div className="lg:col-span-5 space-y-5 min-w-0">
                {/* Status + Telemetry Metrics Strip */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 rounded-full border border-[#D6952F]/35 bg-[#D6952F]/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#9A681B] dark:text-[#F6D58A]">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#D6952F] animate-pulse" />
                    <span>Live Global Network</span>
                  </div>

                  {/* Mode Switcher: 3D Globe vs 2D Map */}
                  <div className="inline-flex items-center rounded-full border border-[#E5DEC9] bg-white p-0.5 text-[11px] font-bold shadow-xs dark:border-white/15 dark:bg-white/[0.04]">
                    <button
                      type="button"
                      onClick={() => setViewMode('globe')}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition cursor-pointer ${
                        viewMode === 'globe'
                          ? 'bg-[#061B36] text-[#F6D58A] shadow-xs dark:bg-[#D6952F] dark:text-[#061B36]'
                          : 'text-[#5B6479] hover:text-[#061B36] dark:text-[#C9D3EA] dark:hover:text-white'
                      }`}
                    >
                      <HiGlobeAmericas className="h-3.5 w-3.5" />
                      <span>3D Globe</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('flat')}
                      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition cursor-pointer ${
                        viewMode === 'flat'
                          ? 'bg-[#061B36] text-[#F6D58A] shadow-xs dark:bg-[#D6952F] dark:text-[#061B36]'
                          : 'text-[#5B6479] hover:text-[#061B36] dark:text-[#C9D3EA] dark:hover:text-white'
                      }`}
                    >
                      <span>Flat Map</span>
                    </button>
                  </div>
                </div>

                {/* Inline Impact Counters */}
                <div className="grid grid-cols-3 gap-2.5" id="mapStats">
                  <div className="rounded-2xl border border-[#E9E5DC] bg-white px-3 py-3 text-center shadow-xs dark:border-white/10 dark:bg-[#10243E]">
                    <b className="block text-xl sm:text-2xl font-extrabold text-[#061B36] dark:text-[#F6D58A] leading-none">
                      {totalLiveRoles}
                    </b>
                    <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-[#5B6479] dark:text-[#9FB0CC]">
                      Live Roles
                    </span>
                  </div>
                  <div className="rounded-2xl border border-[#E9E5DC] bg-white px-3 py-3 text-center shadow-xs dark:border-white/10 dark:bg-[#10243E]">
                    <b className="block text-xl sm:text-2xl font-extrabold text-[#061B36] dark:text-[#F6D58A] leading-none">
                      {countries.length}
                    </b>
                    <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-[#5B6479] dark:text-[#9FB0CC]">
                      Countries
                    </span>
                  </div>
                  <div className="rounded-2xl border border-[#E9E5DC] bg-white px-3 py-3 text-center shadow-xs dark:border-white/10 dark:bg-[#10243E]">
                    <b className="block text-xl sm:text-2xl font-extrabold text-[#061B36] dark:text-[#F6D58A] leading-none">
                      {totalCities}
                    </b>
                    <span className="mt-1 block text-[10px] font-semibold uppercase tracking-wider text-[#5B6479] dark:text-[#9FB0CC]">
                      Hiring Cities
                    </span>
                  </div>
                </div>

                {/* Focused Market OR Global Overview Spotlight Card */}
                {featuredCountry ? (
                  <div className="relative overflow-hidden rounded-2xl border border-[#C8943E]/45 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(6,27,54,0.22)] dark:border-[#D6952F]/40 dark:bg-[#10243E]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E9E5DC] bg-[#FCFBF7] text-2xl leading-none shadow-inner dark:border-white/15 dark:bg-[#08172E]">
                          {COUNTRY_FLAGS[featuredCountry.cc] || '🌐'}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8943E] dark:text-[#F0C27B]">
                              Selected Market
                            </span>
                            <button
                              type="button"
                              onClick={resetMap}
                              className="rounded-full border border-[#E9E5DC] bg-[#FCFBF7] px-2 py-0.5 text-[9.5px] font-semibold text-[#5B6479] hover:border-[#C8943E] hover:text-[#061B36] dark:border-white/15 dark:bg-white/[0.06] dark:text-[#C9D3EA] dark:hover:text-white transition cursor-pointer"
                            >
                              Global View ×
                            </button>
                          </div>
                          <h3 className="text-lg font-extrabold text-[#061B36] dark:text-white leading-tight truncate mt-0.5">
                            {featuredCountry.name}
                          </h3>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <b className="block text-2xl font-extrabold text-[#061B36] dark:text-[#F6D58A] leading-none">
                          {featuredCountry.count}
                        </b>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5B6479] dark:text-[#9FB0CC]">
                          {featuredCountry.count === 1 ? 'Role' : 'Roles'}
                        </span>
                      </div>
                    </div>

                    {featuredCountry.cities.size > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {Array.from(featuredCountry.cities)
                          .slice(0, 5)
                          .map((city) => (
                            <Link
                              key={city}
                              href={`/opportunities?country=${encodeURIComponent(featuredCountry.name)}&search=${encodeURIComponent(city)}`}
                              className="inline-flex items-center gap-1 rounded-full border border-[#E9E5DC] bg-[#FCFBF7] px-2.5 py-1 text-[11px] font-medium text-[#061B36] hover:border-[#C8943E] hover:bg-[#D6952F]/10 dark:border-white/15 dark:bg-[#08172E]/85 dark:text-[#E2E8F0] dark:hover:border-[#F0C27B] transition no-underline"
                            >
                              <HiMapPin className="h-3 w-3 text-[#C8943E] dark:text-[#F0C27B]" />
                              <span>{city}</span>
                            </Link>
                          ))}
                      </div>
                    )}

                    {featuredCountry.inds.size > 0 && (
                      <p className="mt-3 text-[11px] text-[#5B6479] dark:text-[#9FB0CC] truncate">
                        Key sectors: {Array.from(featuredCountry.inds).slice(0, 4).join(' · ')}
                      </p>
                    )}

                    <Link
                      href={`/opportunities?country=${encodeURIComponent(featuredCountry.name)}`}
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#061B36] to-[#0E2F5A] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#F6D58A] shadow-[0_12px_26px_-10px_rgba(6,27,54,0.45)] hover:from-[#0B2A52] hover:to-[#133D73] dark:from-[#E5A944] dark:to-[#C8842D] dark:text-[#061B36] dark:hover:from-[#F0C27B] dark:hover:to-[#D6952F] transition no-underline"
                    >
                      <span>Explore {featuredCountry.name} Opportunities</span>
                      <HiArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="relative overflow-hidden rounded-2xl border border-[#E5DEC9] bg-white p-5 shadow-[0_18px_40px_-24px_rgba(6,27,54,0.18)] dark:border-[#D6952F]/35 dark:bg-[#10243E]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D6952F]/30 bg-[#D6952F]/10 text-[#C8943E] dark:text-[#F6D58A] shadow-inner">
                          <HiGlobeAmericas className="h-6 w-6" />
                        </span>
                        <div className="min-w-0">
                          <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#C8943E] dark:text-[#F0C27B]">
                            {activeRegionSummary.isRegionFiltered ? 'Regional Coverage' : 'Worldwide Coverage'}
                          </span>
                          <h3 className="text-lg font-extrabold text-[#061B36] dark:text-white leading-tight truncate">
                            {activeRegionSummary.label}
                          </h3>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <b className="block text-2xl font-extrabold text-[#061B36] dark:text-[#F6D58A] leading-none">
                          {activeRegionSummary.roles}
                        </b>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#5B6479] dark:text-[#9FB0CC]">
                          {activeRegionSummary.roles === 1 ? 'Role' : 'Roles'}
                        </span>
                      </div>
                    </div>

                    {activeRegionSummary.topCities.length > 0 && (
                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {activeRegionSummary.topCities.map((item) => (
                          <Link
                            key={`${item.cc}-${item.city}`}
                            href={`/opportunities?country=${encodeURIComponent(item.country)}&search=${encodeURIComponent(item.city)}`}
                            className="inline-flex items-center gap-1 rounded-full border border-[#E9E5DC] bg-[#FCFBF7] px-2.5 py-1 text-[11px] font-medium text-[#061B36] hover:border-[#C8943E] hover:bg-[#D6952F]/10 dark:border-white/15 dark:bg-[#08172E]/85 dark:text-[#E2E8F0] dark:hover:border-[#F0C27B] transition no-underline"
                          >
                            <HiMapPin className="h-3 w-3 text-[#C8943E] dark:text-[#F0C27B]" />
                            <span>{item.city}</span>
                          </Link>
                        ))}
                      </div>
                    )}

                    {activeRegionSummary.topIndustries.length > 0 && (
                      <p className="mt-3 text-[11px] text-[#5B6479] dark:text-[#9FB0CC] truncate">
                        Sectors: {activeRegionSummary.topIndustries.join(' · ')}
                      </p>
                    )}

                    <Link
                      href="/opportunities"
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#061B36] to-[#0E2F5A] px-4 py-2.5 text-xs sm:text-sm font-bold text-[#F6D58A] shadow-[0_12px_26px_-10px_rgba(6,27,54,0.45)] hover:from-[#0B2A52] hover:to-[#133D73] dark:from-[#E5A944] dark:to-[#C8842D] dark:text-[#061B36] dark:hover:from-[#F0C27B] dark:hover:to-[#D6952F] transition no-underline"
                    >
                      <span>Browse All Global Opportunities</span>
                      <HiArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                )}

                {/* Quick-Jump Country Orbit Pills */}
                <div>
                  <div className="mb-2 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#5B6479] dark:text-[#9FB0CC]">
                    <span>Fly to Hiring Hub</span>
                    {viewMode === 'globe' && (
                      <button
                        type="button"
                        onClick={() => setAutoSpin((s) => !s)}
                        className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#C8943E] dark:text-[#F0C27B] hover:underline cursor-pointer"
                      >
                        {autoSpin ? (
                          <>
                            <HiPause className="h-3 w-3" />
                            <span>Pause Spin</span>
                          </>
                        ) : (
                          <>
                            <HiPlay className="h-3 w-3" />
                            <span>Spin Globe</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5" id="mapList">
                    {sortedTiles.map((c) => {
                      const active = featuredCountry?.cc === c.cc || highlightedCC === c.cc;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => focusCountry(c.cc)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11.5px] font-semibold transition cursor-pointer ${
                            active
                              ? 'border-[#061B36] bg-[#061B36] text-[#F6D58A] shadow-xs dark:border-[#F0C27B] dark:bg-[#D6952F] dark:text-[#061B36]'
                              : 'border-[#E9E5DC] bg-white text-[#061B36] hover:border-[#C8943E] dark:border-white/10 dark:bg-white/[0.04] dark:text-[#E2E8F0] dark:hover:border-[#D6952F]/50 dark:hover:bg-white/[0.09]'
                          }`}
                        >
                          <span>{COUNTRY_FLAGS[c.cc] || '🌐'}</span>
                          <span>{c.cc}</span>
                          <span
                            className={`text-[10.5px] font-extrabold ${
                              active
                                ? 'text-[#F6D58A] dark:text-[#061B36]'
                                : 'text-[#C8943E] dark:text-[#F0C27B]'
                            }`}
                          >
                            {c.count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* RIGHT VISUAL STAGE: 3D ROTATING GLOBE OR 2D CHOROPLETH ATLAS */}
              <div className="lg:col-span-7 flex flex-col items-center justify-center min-w-0">
                {/* Region Corridor Filter Ribbon above Globe */}
                <div
                  className="mb-3 flex max-w-full items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
                  id="mapRegions"
                >
                  {availableRegions.map(([name, ccs]) => {
                    const count = ccs.reduce((acc, cc) => acc + (byCC[cc]?.count || 0), 0);
                    const isActive = mapRegion === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        onClick={() => handleRegionClick(name, ccs)}
                        className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-[0.74rem] font-semibold transition flex items-center cursor-pointer ${
                          isActive
                            ? 'bg-[#061B36] text-[#F6D58A] font-bold shadow-xs dark:bg-[#D6952F] dark:text-[#061B36]'
                            : 'bg-white border border-[#E9E5DC] text-[#061B36] hover:border-[#C8943E] dark:bg-white/[0.05] dark:border-white/[0.12] dark:text-[#DCE5F5] dark:hover:border-[#D6952F]/45 dark:hover:bg-white/[0.1]'
                        }`}
                      >
                        <span>{name}</span>
                        <em className="not-italic opacity-75 ml-1">{count}</em>
                      </button>
                    );
                  })}
                </div>

                {viewMode === 'globe' ? (
                  <InteractiveGlobalAtlas
                    countries={globeCountries}
                    maxCount={maxCount}
                    selectedCC={featuredCountry?.cc ?? highlightedCC}
                    filteredCCs={activeFilteredCCs}
                    targetFocus={globeTarget}
                    autoSpin={autoSpin}
                    onSelectCountry={(cc) => focusCountry(cc)}
                  />
                ) : (
                  <div
                    ref={stageRef}
                    className={`relative w-full overflow-hidden rounded-2xl border border-[#061B36]/15 bg-[#061B36] p-2 sm:p-3 min-h-[260px] sm:min-h-[380px] flex items-center justify-center dark:border-white/10 ${
                      viewBox.w < MAPW ? 'touch-none' : 'touch-pan-y'
                    } cursor-grab active:cursor-grabbing select-none`}
                    id="mapStage"
                    onPointerDown={handlePointerDown}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerLeave={() => {
                      dragRef.current.isDown = false;
                      setTooltip(null);
                    }}
                  >
                    <svg
                      ref={svgRef}
                      id="mapSvg"
                      viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
                      preserveAspectRatio="xMidYMid meet"
                      className="w-full h-auto block"
                      role="img"
                      aria-label="Flat corridor atlas of countries with live opportunities"
                    >
                      <defs>
                        <pattern id="mdots" width="12" height="12" patternUnits="userSpaceOnUse">
                          <circle cx="1.5" cy="1.5" r="0.65" fill="rgba(240,194,123,0.14)" />
                        </pattern>
                        <linearGradient id="tierLow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#C8943E" />
                          <stop offset="1" stopColor="#9A681B" />
                        </linearGradient>
                        <linearGradient id="tierMid" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#F0C27B" />
                          <stop offset="1" stopColor="#D6952F" />
                        </linearGradient>
                        <linearGradient id="tierHigh" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0" stopColor="#FFF0C2" />
                          <stop offset="1" stopColor="#E5A944" />
                        </linearGradient>
                        <linearGradient id="arcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#D6952F" stopOpacity="0.25" />
                          <stop offset="50%" stopColor="#F6D58A" stopOpacity="0.9" />
                          <stop offset="100%" stopColor="#D6952F" stopOpacity="0.25" />
                        </linearGradient>
                      </defs>

                      <rect x="-2000" y="-2000" width="5000" height="5000" fill="url(#mdots)" />
                      <g stroke="rgba(240,194,123,0.08)" strokeWidth={0.6} pointerEvents="none">
                        {LAT_LINES.map((y) => (
                          <line key={`lat-${y}`} x1={0} y1={y} x2={MAPW} y2={y} />
                        ))}
                        {LON_LINES.map((x) => (
                          <line key={`lon-${x}`} x1={x} y1={0} x2={x} y2={MAPH} />
                        ))}
                      </g>

                      <g id="worldMap">
                        {WORLD_MAP_PATHS.map((p) => {
                          const cc = NUM2CC[p.n];
                          const c = cc ? byCC[cc] : null;
                          const hasJobs = Boolean(c);
                          const isHighlighted = highlightedCC === cc || featuredCountry?.cc === cc;

                          let fill = '#1B3B66';
                          let stroke = '#061B36';
                          let strokeWidth = 0.6;
                          let cursor = 'default';

                          if (hasJobs && c) {
                            cursor = 'pointer';
                            if (isHighlighted) {
                              fill = '#FFF7DF';
                              stroke = '#FFFFFF';
                              strokeWidth = 1.3;
                            } else {
                              fill = 'url(#tierMid)';
                              stroke = '#F6D58A';
                            }
                          }

                          return (
                            <path
                              key={p.n}
                              d={p.d}
                              fill={fill}
                              stroke={stroke}
                              strokeWidth={strokeWidth}
                              style={{
                                vectorEffect: 'non-scaling-stroke',
                                transition: 'fill 0.25s, stroke 0.2s',
                                cursor,
                              }}
                              onMouseEnter={(e) => {
                                if (hasJobs && c && stageRef.current) {
                                  const rect = stageRef.current.getBoundingClientRect();
                                  setTooltip({
                                    text: `${COUNTRY_FLAGS[cc] || ''} ${c.name} · ${c.count} live ${c.count === 1 ? 'role' : 'roles'}`,
                                    x: e.clientX - rect.left + 14,
                                    y: e.clientY - rect.top + 14,
                                  });
                                }
                              }}
                              onMouseLeave={() => setTooltip(null)}
                              onClick={() => {
                                if (hasJobs && c && !dragRef.current.moved) {
                                  focusCountry(cc);
                                }
                              }}
                            />
                          );
                        })}
                      </g>

                      <g id="corridorArcs" pointerEvents="none">
                        {activeCorridorArcs.map((arc) => (
                          <path
                            key={arc.key}
                            d={arc.d}
                            fill="none"
                            stroke="url(#arcGrad)"
                            strokeWidth={Math.max(0.8, 1.35 * (viewBox.w / MAPW))}
                            strokeDasharray="4 4"
                          />
                        ))}
                      </g>

                      <g id="mapMarkers">
                        {markerClusters.map((cl, idx) => {
                          const isMulti = cl.m.length > 1;
                          const isHl =
                            Boolean(highlightedCC && cl.m.some((m) => m.cc === highlightedCC)) ||
                            Boolean(featuredCountry && cl.m.some((m) => m.cc === featuredCountry.cc));
                          const k = Math.min(2.4, Math.max(1, 760 / svgWidth));
                          const z = MAPW / viewBox.w / k;
                          const r = (isMulti ? 11 : 9.5) / z;
                          const sw = 1.6 / z;
                          const fs = 9 / z;

                          return (
                            <g
                              key={idx}
                              className="cursor-pointer outline-none"
                              onClick={() => {
                                if (dragRef.current.moved) return;
                                if (isMulti) {
                                  zoomToCountries(cl.m.map((m) => m.cc));
                                } else {
                                  focusCountry(cl.m[0].cc);
                                }
                              }}
                            >
                              <circle
                                cx={cl.x}
                                cy={cl.y}
                                r={r}
                                fill={isHl ? '#F6D58A' : isMulti ? '#D6952F' : '#061B36'}
                                stroke={isHl ? '#FFFFFF' : isMulti ? '#FFFFFF' : '#F0C27B'}
                                strokeWidth={sw}
                              />
                              <text
                                x={cl.x}
                                y={cl.y}
                                fontSize={fs}
                                fill={isHl || isMulti ? '#061B36' : '#F6D58A'}
                                fontFamily="'Poppins', sans-serif"
                                fontWeight={700}
                                textAnchor="middle"
                                dominantBaseline="central"
                                className="pointer-events-none"
                              >
                                {cl.n}
                              </text>
                            </g>
                          );
                        })}
                      </g>
                    </svg>

                    <div className="mzoom absolute right-3 bottom-3 flex items-center gap-1.5 z-10">
                      <button
                        type="button"
                        aria-label="Zoom in"
                        onClick={() => zoomBy(1.6)}
                        className="w-8 h-8 rounded-lg border border-[#D6952F]/35 bg-[#061B36]/90 hover:bg-[#D6952F] hover:text-[#061B36] text-white text-sm font-bold flex items-center justify-center cursor-pointer"
                      >
                        +
                      </button>
                      <button
                        type="button"
                        aria-label="Zoom out"
                        onClick={() => zoomBy(1 / 1.6)}
                        className="w-8 h-8 rounded-lg border border-[#D6952F]/35 bg-[#061B36]/90 hover:bg-[#D6952F] hover:text-[#061B36] text-white text-sm font-bold flex items-center justify-center cursor-pointer"
                      >
                        −
                      </button>
                      <button
                        type="button"
                        aria-label="Reset view"
                        onClick={resetMap}
                        className="w-8 h-8 rounded-lg border border-[#D6952F]/35 bg-[#061B36]/90 hover:bg-[#D6952F] hover:text-[#061B36] text-white text-sm font-bold flex items-center justify-center cursor-pointer"
                      >
                        ⟲
                      </button>
                    </div>

                    {tooltip && (
                      <div
                        className="absolute pointer-events-none bg-[#061B36]/95 border border-[#D6952F]/45 text-white text-xs font-semibold px-3 py-1.5 rounded-xl shadow-xl whitespace-nowrap z-20"
                        style={{ left: tooltip.x, top: tooltip.y }}
                      >
                        {tooltip.text}
                      </div>
                    )}
                  </div>
                )}

                {/* Compact Legend Beneath Visual Stage */}
                <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[#5B6479] dark:text-[#9FB0CC]">
                  <span className="inline-flex items-center">
                    <i className="w-2.5 h-2.5 rounded-full bg-[#D6952F] inline-block mr-1.5" />
                    Active Hiring Market
                  </span>
                  <span className="inline-flex items-center">
                    <i className="w-2.5 h-2.5 rounded-full bg-[#FFF7DF] ring-1 ring-[#C8943E]/60 inline-block mr-1.5" />
                    Selected Market
                  </span>
                  <span className="inline-flex items-center">
                    <i className="w-2.5 h-2.5 rounded-full bg-[#1B3B66] inline-block mr-1.5" />
                    Other Regions
                  </span>
                  <span className="inline-flex items-center">
                    <HiSparkles className="h-3 w-3 text-[#C8943E] dark:text-[#F0C27B] mr-1" />
                    Global Corridors
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
        </ScrollReveal>

        {/* Country Directory Mobile Circular Carousel & Desktop Grid */}
        {(() => {
          const renderCountryCard = (
            c: CountryInfo,
            options?: { isMobileMarquee?: boolean; isClone?: boolean },
          ) => {
            const isMobileMarquee = Boolean(options?.isMobileMarquee);
            const isClone = Boolean(options?.isClone);
            const flag = COUNTRY_FLAGS[c.cc] || '🌐';
            const citiesArray = Array.from(c.cities);
            const isHighlighted = highlightedCC === c.cc;
            const isLocationsOpen = openLocationCC === c.cc;

            return (
              <div
                data-country-location-dropdown
                onMouseEnter={() => setHighlightedCC(c.cc)}
                onMouseLeave={() => setHighlightedCC(null)}
                className={`group relative flex h-full w-full flex-col justify-between rounded-[14px] border bg-white p-4 text-left transition-all duration-200 shadow-sm hover:-translate-y-1 hover:shadow-[0_12px_28px_-10px_rgba(6,27,54,0.12)] dark:bg-[#10243E] dark:hover:shadow-[0_12px_28px_-10px_rgba(0,0,0,0.4)] ${
                  isHighlighted || isLocationsOpen
                    ? 'border-[#C8943E] ring-1 ring-[#C8943E]/30'
                    : 'border-[#E9E5DC] dark:border-white/10 hover:border-[#C8943E]'
                }`}
              >
                <div>
                  {/* Header: Flag + Code + Live Hiring Badge */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl leading-none" role="img" aria-label={c.name}>
                        {flag}
                      </span>
                      <span className="rounded bg-[#061B36]/5 px-1.5 py-0.5 font-mono text-[11px] font-bold text-content dark:bg-white/10 dark:text-white">
                        {c.cc}
                      </span>
                    </div>

                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                      <span className="relative flex h-1.5 w-1.5">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                        <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      </span>
                      Hiring now
                    </span>
                  </div>

                  {/* Country Name + Interactive Arrow */}
                  <Link
                    href={`/opportunities?country=${encodeURIComponent(c.name)}`}
                    tabIndex={isClone ? -1 : undefined}
                    className="mt-2.5 flex items-center justify-between gap-1.5 no-underline"
                  >
                    <h3 className="font-['Poppins',sans-serif] text-[0.95rem] font-bold text-[#061B36] transition-colors group-hover:text-[#C8943E] dark:text-white line-clamp-1">
                      {c.name}
                    </h3>
                    <HiArrowUpRight className="h-4 w-4 shrink-0 text-[#9FB0CC] transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#C8943E]" />
                  </Link>

                  {/* Metric Counter Display */}
                  <div className="mt-1.5 flex items-baseline gap-1.5">
                    <span className="font-['Poppins',sans-serif] text-2xl font-extrabold tracking-tight text-[#061B36] transition-colors group-hover:text-[#C8842D] dark:text-white dark:group-hover:text-[#F0C27B]">
                      {c.count}
                    </span>
                    <span className="text-[11px] font-medium text-[#5B6479] dark:text-[#AEB9D6]">
                      {c.count === 1 ? 'active opportunity' : 'active opportunities'}
                    </span>
                  </div>

                  {/* Opportunity Demand Volume Bar */}
                  <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-[#F3F1EB] dark:bg-white/10">
                    <div
                      className="ge-demand-bar h-full rounded-full transition-colors duration-300 bg-gradient-to-r from-[#C8842D] to-[#F0C27B] group-hover:from-[#D97706] group-hover:to-[#FDE68A]"
                      style={{ width: `${Math.max(14, (c.count / maxCount) * 100)}%` }}
                    />
                  </div>

                  {/* Locations Row with Fixed-Height Floating Dropdown Trigger */}
                  <div className="relative mt-2.5 flex items-center justify-between gap-2 text-[11px] text-[#5B6479] dark:text-[#AEB9D6]">
                    <div className="flex min-w-0 items-center gap-1">
                      <HiMapPin className="h-3.5 w-3.5 shrink-0 text-[#C8943E]" />
                      <span className="truncate">
                        {citiesArray.length > 0 ? citiesArray[0] : 'Multiple hubs'}
                        {citiesArray.length > 1 ? ` +${citiesArray.length - 1}` : ''}
                      </span>
                    </div>

                    {citiesArray.length > 0 && (
                      <button
                        type="button"
                        tabIndex={isClone ? -1 : undefined}
                        aria-expanded={isLocationsOpen}
                        onClick={() => setOpenLocationCC(isLocationsOpen ? null : c.cc)}
                        className={`inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-0.5 text-[10.5px] font-bold transition cursor-pointer ${
                          isLocationsOpen
                            ? 'border-[#D6952F] bg-[#061B36] text-[#F0C27B]'
                            : 'border-[#E9E5DC] bg-[#FAF8F5] text-[#061B36] hover:border-[#D6952F] dark:border-white/15 dark:bg-white/5 dark:text-[#F0C27B]'
                        }`}
                      >
                        <span>Locations ({citiesArray.length})</span>
                        {isLocationsOpen ? (
                          <HiChevronUp className="h-3 w-3" />
                        ) : (
                          <HiChevronDown className="h-3 w-3" />
                        )}
                      </button>
                    )}

                    {/* Floating Dropdown Popover on desktop (mobile renders below marquee to avoid clipping) */}
                    {!isMobileMarquee && isLocationsOpen && (
                      <div className="absolute left-0 right-0 top-full z-40 mt-2 rounded-2xl border border-[#D6952F]/50 bg-white p-3 shadow-[0_18px_40px_-12px_rgba(6,27,54,0.28)] dark:border-[#D6952F]/40 dark:bg-[#081B33]">
                        <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#E9E5DC] pb-1.5 dark:border-white/10">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#B37517] dark:text-[#F0C27B]">
                            Exact Locations in {c.name}
                          </span>
                          <button
                            type="button"
                            onClick={() => setOpenLocationCC(null)}
                            className="text-[10px] font-bold text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white cursor-pointer"
                          >
                            Close
                          </button>
                        </div>
                        <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto pr-0.5">
                          {citiesArray
                            .slice()
                            .sort((a, b) => (c.cityCounts[b] || 0) - (c.cityCounts[a] || 0))
                            .map((city) => {
                              const cityCount = c.cityCounts[city] || 0;
                              return (
                                <Link
                                  key={city}
                                  href={`/opportunities?country=${encodeURIComponent(c.name)}&search=${encodeURIComponent(city)}`}
                                  onClick={() => setOpenLocationCC(null)}
                                  className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#061B36] transition hover:border-[#D6952F] hover:bg-[#D6952F]/15 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#D6952F]"
                                >
                                  <HiMapPin className="h-3 w-3 shrink-0 text-[#D6952F]" />
                                  <span>{city}</span>
                                  {cityCount > 0 && (
                                    <span className="rounded-full bg-[#061B36] px-1.5 py-0.2 text-[10px] font-extrabold text-[#F0C27B]">
                                      {cityCount}
                                    </span>
                                  )}
                                </Link>
                              );
                            })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Compact Card Footer */}
                <div className="mt-3 flex items-center justify-between border-t border-[#E9E5DC]/80 pt-2 text-[11px] font-semibold dark:border-white/10">
                  <span className="text-[#5B6479] dark:text-[#AEB9D6]">
                    Global Vaults
                  </span>
                  <Link
                    href={`/opportunities?country=${encodeURIComponent(c.name)}`}
                    tabIndex={isClone ? -1 : undefined}
                    className="inline-flex items-center gap-0.5 text-[#C8943E] transition-all hover:translate-x-0.5 no-underline"
                  >
                    View <HiArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            );
          };

          const openMobileCountry = openLocationCC
            ? sortedTiles.find((c) => c.cc === openLocationCC) ?? null
            : null;
          const openMobileCities = openMobileCountry ? Array.from(openMobileCountry.cities) : [];

          return (
            <>
              <div className="md:hidden mt-7">
                <MobileInfiniteCarousel
                  items={sortedTiles}
                  getKey={(c) => c.cc || c.name}
                  durationSeconds={Math.max(18, sortedTiles.length * 4.5)}
                  forcePaused={Boolean(openLocationCC)}
                  className="-mx-4 sm:-mx-5"
                  itemClassName="w-[278px] shrink-0 pr-4 flex"
                  ariaLabel="Global country opportunity hubs"
                  renderItem={(c, _idx, isClone) =>
                    renderCountryCard(c, { isMobileMarquee: true, isClone })
                  }
                />

                {openMobileCountry && openMobileCities.length > 0 && (
                  <div
                    data-country-location-dropdown
                    className="mt-3 rounded-2xl border border-[#D6952F]/50 bg-white p-3.5 shadow-[0_14px_34px_-12px_rgba(6,27,54,0.22)] dark:border-[#D6952F]/40 dark:bg-[#081B33]"
                  >
                    <div className="mb-2.5 flex items-center justify-between gap-2 border-b border-[#E9E5DC] pb-2 dark:border-white/10">
                      <span className="text-[10.5px] font-bold uppercase tracking-wider text-[#B37517] dark:text-[#F0C27B]">
                        Exact Locations in {openMobileCountry.name}
                      </span>
                      <button
                        type="button"
                        onClick={() => setOpenLocationCC(null)}
                        className="text-[11px] font-bold text-[#8C9AC0] hover:text-[#061B36] dark:hover:text-white cursor-pointer"
                      >
                        Close
                      </button>
                    </div>
                    <div className="flex max-h-44 flex-wrap gap-1.5 overflow-y-auto pr-0.5">
                      {openMobileCities
                        .slice()
                        .sort(
                          (a, b) =>
                            (openMobileCountry.cityCounts[b] || 0) -
                            (openMobileCountry.cityCounts[a] || 0),
                        )
                        .map((city) => {
                          const cityCount = openMobileCountry.cityCounts[city] || 0;
                          return (
                            <Link
                              key={city}
                              href={`/opportunities?country=${encodeURIComponent(openMobileCountry.name)}&search=${encodeURIComponent(city)}`}
                              onClick={() => setOpenLocationCC(null)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-[#E9E5DC] bg-[#FAF8F5] px-2.5 py-1 text-[11px] font-semibold text-[#061B36] transition hover:border-[#D6952F] hover:bg-[#D6952F]/15 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 dark:hover:border-[#D6952F]"
                            >
                              <HiMapPin className="h-3 w-3 shrink-0 text-[#D6952F]" />
                              <span>{city}</span>
                              {cityCount > 0 && (
                                <span className="rounded-full bg-[#061B36] px-1.5 py-0.2 text-[10px] font-extrabold text-[#F0C27B]">
                                  {cityCount}
                                </span>
                              )}
                            </Link>
                          );
                        })}
                    </div>
                  </div>
                )}
              </div>

              <div
                className="hidden md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 mt-7"
                id="countryGrid"
              >
                {visibleTiles.map((c, idx) => (
                  <ScrollReveal
                    key={c.name}
                    delay={(idx % 3) * 80}
                    className={`h-full ${openLocationCC === c.cc ? 'relative z-30' : ''}`}
                  >
                    {renderCountryCard(c)}
                  </ScrollReveal>
                ))}
              </div>
            </>
          );
        })()}

        {/* View All / Show Less Toggle Button (Desktop Grid) */}
        {sortedTiles.length > 6 && (
          <div className="mt-8 hidden md:flex flex-col items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setShowAll((prev) => !prev)}
              className="group inline-flex items-center justify-center gap-2 rounded-xl border border-[#D6952F]/40 bg-[#061B36] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#0B2548] hover:border-[#D6952F] hover:shadow-md focus:outline-none focus:ring-2 focus:ring-[#D6952F]/50 dark:bg-[#D6952F] dark:text-[#061B36] dark:hover:bg-[#C8842D]"
            >
              <span>
                {showAll
                  ? 'Show Top 6 Countries'
                  : `View All ${sortedTiles.length} Countries`}
              </span>
              {showAll ? (
                <HiChevronUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
              ) : (
                <HiChevronDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
              )}
            </button>
            <p className="text-[11px] text-[#5B6479] dark:text-[#AEB9D6]">
              {showAll
                ? `Showing all ${sortedTiles.length} active country talent markets`
                : `Displaying top 6 of ${sortedTiles.length} countries with live opportunities`}
            </p>
          </div>
        )}

        {/* Billnote summary (.billnote#countryNote) */}
        <style>{`
          @keyframes ge-bar-reload {
            0% {
              transform: scaleX(0);
            }
            100% {
              transform: scaleX(1);
            }
          }
          .group:hover .ge-demand-bar {
            transform-origin: left center;
            animation: ge-bar-reload 750ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
          }
        `}</style>
        <p className="text-center text-[#5B6479] dark:text-[#AEB9D6] text-[0.85rem] mt-[18px]" id="countryNote">
          {countries.length} countries worldwide · {totalLiveRoles} active opportunities · counted once per Job ID
        </p>
      </div>
    </section>
  );
}
