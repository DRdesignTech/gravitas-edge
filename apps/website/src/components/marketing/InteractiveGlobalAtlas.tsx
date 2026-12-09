'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WORLD_MAP_PATHS, NUM2CC, MARKERS, COUNTRY_FLAGS } from './worldMapData';

export interface AtlasCountryStat {
  cc: string;
  name: string;
  count: number;
}

interface ParsedFeature {
  cc: string | undefined;
  rings: Array<Array<[number, number]>>; // [lonRad, latRad]
}

interface InteractiveGlobalAtlasProps {
  countries: AtlasCountryStat[];
  maxCount: number;
  selectedCC: string | null;
  filteredCCs?: string[] | null;
  targetFocus: {
    cc?: string;
    ccs?: string[];
    lonDeg?: number;
    latDeg?: number;
    nonce: number;
  } | null;
  autoSpin: boolean;
  onSelectCountry: (cc: string) => void;
}

const CORRIDOR_PAIRS: readonly [string, string][] = [
  ['US', 'GB'],
  ['US', 'CA'],
  ['GB', 'DE'],
  ['GB', 'AE'],
  ['GB', 'NG'],
  ['DE', 'AE'],
  ['DE', 'IN'],
  ['AE', 'SA'],
  ['AE', 'IN'],
  ['AE', 'KE'],
  ['AE', 'SG'],
  ['AE', 'ZA'],
  ['KE', 'IN'],
  ['KE', 'SG'],
  ['NG', 'ZA'],
  ['IN', 'SG'],
  ['IN', 'HK'],
  ['SG', 'AU'],
  ['SG', 'JP'],
  ['HK', 'JP'],
  ['AU', 'NZ'],
  ['FR', 'GB'],
  ['FR', 'CH'],
];

const DEG2RAD = Math.PI / 180;
const MERC_SCALE = 151.5;

/** Convert worldMapData 960x470 Mercator coordinates into [lonRad, latRad]. */
function xyToLonLatRad(x: number, y: number): [number, number] {
  const lonRad = (x - 480) / MERC_SCALE;
  const latRad = 2 * Math.atan(Math.exp((268 - y) / MERC_SCALE)) - Math.PI / 2;
  return [lonRad, latRad];
}

function parseSvgRings(d: string): Array<Array<[number, number]>> {
  const rings: Array<Array<[number, number]>> = [];
  const subpaths = d.split('M').filter(Boolean);
  for (const sub of subpaths) {
    const pts: Array<[number, number]> = [];
    const matches = sub.matchAll(/([-\d.]+),([-\d.]+)/g);
    for (const m of matches) {
      const x = Number(m[1]);
      const y = Number(m[2]);
      if (!Number.isNaN(x) && !Number.isNaN(y)) {
        pts.push(xyToLonLatRad(x, y));
      }
    }
    if (pts.length >= 3) {
      rings.push(pts);
    }
  }
  return rings;
}

/** 3D unit vector on unit sphere (x=east, y=north, z=prime-meridian front). */
function projectPoint(
  lon: number,
  lat: number,
  centerLon: number,
  centerLat: number,
): { vx: number; vy: number; vz: number } {
  const dLon = lon - centerLon;
  const cosLat = Math.cos(lat);
  const sinLat = Math.sin(lat);
  const cosPhi0 = Math.cos(centerLat);
  const sinPhi0 = Math.sin(centerLat);

  const vx = cosLat * Math.sin(dLon);
  const vy = cosPhi0 * sinLat - sinPhi0 * cosLat * Math.cos(dLon);
  const vz = sinPhi0 * sinLat + cosPhi0 * cosLat * Math.cos(dLon);
  return { vx, vy, vz };
}

/** Spherical linear interpolation step along a great circle. */
function slerpLonLat(
  lon1: number,
  lat1: number,
  lon2: number,
  lat2: number,
  t: number,
): [number, number] {
  const p1 = [Math.cos(lat1) * Math.cos(lon1), Math.cos(lat1) * Math.sin(lon1), Math.sin(lat1)];
  const p2 = [Math.cos(lat2) * Math.cos(lon2), Math.cos(lat2) * Math.sin(lon2), Math.sin(lat2)];
  const dot = Math.max(-1, Math.min(1, p1[0] * p2[0] + p1[1] * p2[1] + p1[2] * p2[2]));
  const omega = Math.acos(dot);
  if (omega < 0.0001) return [lon1, lat1];
  const sinOmega = Math.sin(omega);
  const w1 = Math.sin((1 - t) * omega) / sinOmega;
  const w2 = Math.sin(t * omega) / sinOmega;
  const x = w1 * p1[0] + w2 * p2[0];
  const y = w1 * p1[1] + w2 * p2[1];
  const z = w1 * p1[2] + w2 * p2[2];
  return [Math.atan2(y, x), Math.asin(Math.max(-1, Math.min(1, z)))];
}

export default function InteractiveGlobalAtlas({
  countries,
  maxCount: _maxCount,
  selectedCC,
  filteredCCs = null,
  targetFocus,
  autoSpin,
  onSelectCountry,
}: InteractiveGlobalAtlasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const features = useMemo<ParsedFeature[]>(() => {
    return WORLD_MAP_PATHS.map((p) => ({
      cc: NUM2CC[p.n],
      rings: parseSvgRings(p.d),
    }));
  }, []);

  const byCC = useMemo(() => {
    const map: Record<string, AtlasCountryStat> = {};
    countries.forEach((c) => {
      map[c.cc] = c;
    });
    return map;
  }, [countries]);

  const markerCoords = useMemo(() => {
    return countries
      .filter((c) => MARKERS[c.cc])
      .map((c) => {
        const [lon, lat] = xyToLonLatRad(MARKERS[c.cc][0], MARKERS[c.cc][1]);
        return { ...c, lon, lat };
      });
  }, [countries]);

  const activeArcs = useMemo(() => {
    return CORRIDOR_PAIRS.filter(([a, b]) => byCC[a] && byCC[b] && MARKERS[a] && MARKERS[b]).map(
      ([a, b]) => {
        const [lon1, lat1] = xyToLonLatRad(MARKERS[a][0], MARKERS[a][1]);
        const [lon2, lat2] = xyToLonLatRad(MARKERS[b][0], MARKERS[b][1]);
        const samples: Array<[number, number]> = [];
        const steps = 28;
        for (let i = 0; i <= steps; i += 1) {
          samples.push(slerpLonLat(lon1, lat1, lon2, lat2, i / steps));
        }
        return { from: a, to: b, samples };
      },
    );
  }, [byCC]);

  // Precompute subtle golden coastal/urban sparkle points from landmass vertices (once per mount)
  const cityLights = useMemo(() => {
    const pts: Array<{
      cc: string | undefined;
      lon: number;
      lat: number;
      size: number;
      alpha: number;
      active: boolean;
    }> = [];
    features.forEach((feat, fIdx) => {
      const isActive = Boolean(feat.cc && byCC[feat.cc]);
      const step = isActive ? 4 : 10;
      feat.rings.forEach((ring, rIdx) => {
        for (let i = 0; i < ring.length; i += step) {
          const [lon, lat] = ring[i];
          const hash = Math.abs(Math.sin((fIdx + 1) * 12.9898 + (rIdx + 1) * 78.233 + i * 37.719));
          pts.push({
            cc: feat.cc,
            lon,
            lat,
            size: isActive ? 0.7 + (hash % 1) * 0.9 : 0.4 + (hash % 1) * 0.4,
            alpha: isActive ? 0.48 + (hash % 1) * 0.45 : 0.08 + (hash % 1) * 0.08,
            active: isActive,
          });
        }
      });
    });
    return pts;
  }, [features, byCC]);

  // Start facing EMEA, India & APAC (matching the global corridor showcase view)
  const rotRef = useRef<{ lon: number; lat: number }>({
    lon: 50 * DEG2RAD,
    lat: 18 * DEG2RAD,
  });
  const targetRotRef = useRef<{ lon: number; lat: number } | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startX: number;
    startY: number;
    startLon: number;
    startLat: number;
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    startLon: 0,
    startLat: 0,
  });
  const hoveredCCRef = useRef<string | null>(null);
  const projectedMarkersRef = useRef<
    Array<{ cc: string; name: string; count: number; x: number; y: number; r: number }>
  >([]);

  const [hoverTip, setHoverTip] = useState<{
    cc: string;
    name: string;
    count: number;
    x: number;
    y: number;
  } | null>(null);

  const filteredSet = useMemo(() => {
    if (!filteredCCs || filteredCCs.length === 0) return null;
    return new Set(filteredCCs);
  }, [filteredCCs]);

  // Keep latest reactive props inside a ref so the 60fps canvas animation loop
  // never restarts or clears the canvas when filters, selection, or autoSpin change.
  const renderStateRef = useRef({
    features,
    cityLights,
    byCC,
    markerCoords,
    activeArcs,
    selectedCC,
    filteredSet,
    autoSpin,
  });
  renderStateRef.current = {
    features,
    cityLights,
    byCC,
    markerCoords,
    activeArcs,
    selectedCC,
    filteredSet,
    autoSpin,
  };

  // Sync fly-to rotation target whenever user picks a country or region pill
  useEffect(() => {
    if (!targetFocus) return;
    if (typeof targetFocus.lonDeg === 'number' && typeof targetFocus.latDeg === 'number') {
      targetRotRef.current = {
        lon: targetFocus.lonDeg * DEG2RAD,
        lat: targetFocus.latDeg * DEG2RAD,
      };
      return;
    }
    if (targetFocus.cc && MARKERS[targetFocus.cc]) {
      const [lon, lat] = xyToLonLatRad(MARKERS[targetFocus.cc][0], MARKERS[targetFocus.cc][1]);
      targetRotRef.current = {
        lon,
        lat: Math.max(-48 * DEG2RAD, Math.min(54 * DEG2RAD, lat)),
      };
      return;
    }
    if (targetFocus.ccs && targetFocus.ccs.length > 0) {
      const valid = targetFocus.ccs.filter((cc) => MARKERS[cc]);
      if (valid.length === 0) return;
      let sumSinLon = 0;
      let sumCosLon = 0;
      let sumLat = 0;
      valid.forEach((cc) => {
        const [lon, lat] = xyToLonLatRad(MARKERS[cc][0], MARKERS[cc][1]);
        sumSinLon += Math.sin(lon);
        sumCosLon += Math.cos(lon);
        sumLat += lat;
      });
      targetRotRef.current = {
        lon: Math.atan2(sumSinLon, sumCosLon),
        lat: Math.max(-42 * DEG2RAD, Math.min(50 * DEG2RAD, sumLat / valid.length)),
      };
    }
  }, [targetFocus]);

  // Main 60fps canvas animation loop — initialized once so filter changes never blink/hide the globe
  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = container.clientWidth || 520;
    let height = container.clientHeight || 520;

    const syncSize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(260, rect.width);
      height = Math.max(260, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(container);

    const draw = (now: number) => {
      const {
        features: curFeatures,
        cityLights: curCityLights,
        byCC: curByCC,
        markerCoords: curMarkers,
        activeArcs: curArcs,
        selectedCC: curSelectedCC,
        filteredSet: curFilteredSet,
        autoSpin: curAutoSpin,
      } = renderStateRef.current;
      const rot = rotRef.current;

      // Smoothly spin toward clicked filter/country target OR continuously auto-rotate
      if (!dragRef.current.active) {
        if (targetRotRef.current) {
          let dLon = targetRotRef.current.lon - rot.lon;
          while (dLon > Math.PI) dLon -= Math.PI * 2;
          while (dLon < -Math.PI) dLon += Math.PI * 2;
          const dLat = targetRotRef.current.lat - rot.lat;

          rot.lon += dLon * 0.13;
          rot.lat += dLat * 0.13;

          if (Math.abs(dLon) < 0.002 && Math.abs(dLat) < 0.002) {
            rot.lon = targetRotRef.current.lon;
            rot.lat = targetRotRef.current.lat;
            targetRotRef.current = null;
          }
        } else if (curAutoSpin && !hoveredCCRef.current) {
          rot.lon += 0.0045;
        }
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) * 0.44;

      // 1. Warm Golden-Cream Atmospheric Outer Halo around the Sphere
      const outerGlow = ctx.createRadialGradient(cx, cy, R * 0.86, cx, cy, R * 1.18);
      outerGlow.addColorStop(0, 'rgba(255, 232, 175, 0.55)');
      outerGlow.addColorStop(0.45, 'rgba(218, 165, 65, 0.24)');
      outerGlow.addColorStop(0.78, 'rgba(214, 149, 47, 0.07)');
      outerGlow.addColorStop(1, 'rgba(214, 149, 47, 0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // 2. Deep Obsidian-Sapphire Glass Sphere Base
      const sphereGrad = ctx.createRadialGradient(
        cx - R * 0.32,
        cy - R * 0.34,
        R * 0.08,
        cx,
        cy,
        R,
      );
      sphereGrad.addColorStop(0, '#223246');
      sphereGrad.addColorStop(0.55, '#111C2B');
      sphereGrad.addColorStop(1, '#070E18');

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();
      ctx.clip();

      // 3. Delicate Champagne-Gold Latitude / Longitude Graticule Lines
      ctx.strokeStyle = 'rgba(232, 185, 105, 0.16)';
      ctx.lineWidth = 0.7;
      for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
        const lat = latDeg * DEG2RAD;
        ctx.beginPath();
        let started = false;
        for (let lonDeg = -180; lonDeg <= 180; lonDeg += 6) {
          const { vx, vy, vz } = projectPoint(lonDeg * DEG2RAD, lat, rot.lon, rot.lat);
          if (vz >= 0) {
            const px = cx + vx * R;
            const py = cy - vy * R;
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }
      for (let lonDeg = -150; lonDeg <= 180; lonDeg += 30) {
        const lon = lonDeg * DEG2RAD;
        ctx.beginPath();
        let started = false;
        for (let latDeg = -90; latDeg <= 90; latDeg += 6) {
          const { vx, vy, vz } = projectPoint(lon, latDeg * DEG2RAD, rot.lon, rot.lat);
          if (vz >= 0) {
            const px = cx + vx * R;
            const py = cy - vy * R;
            if (!started) {
              ctx.moveTo(px, py);
              started = true;
            } else {
              ctx.lineTo(px, py);
            }
          } else {
            started = false;
          }
        }
        ctx.stroke();
      }

      // 4. High-Contrast Focused Golden Countries vs. Subdued Unfocused Landmasses
      const singleFocusedCC = hoveredCCRef.current ?? curSelectedCC;
      const hasSingleFocus = Boolean(singleFocusedCC);

      for (const feat of curFeatures) {
        const stat = feat.cc ? curByCC[feat.cc] : undefined;
        const isSingleFocused = Boolean(feat.cc && feat.cc === singleFocusedCC);
        const inAppliedFilter = !curFilteredSet || Boolean(feat.cc && curFilteredSet.has(feat.cc));

        let fillStyle = 'rgba(46, 52, 64, 0.62)';
        let strokeStyle = 'rgba(130, 140, 160, 0.22)';
        let strokeWidth = 0.5;
        let useFocusGlow = false;

        if (stat) {
          if (isSingleFocused) {
            fillStyle = '#FFF6D6';
            strokeStyle = '#FFFFFF';
            strokeWidth = 1.65;
            useFocusGlow = true;
          } else if (inAppliedFilter && !hasSingleFocus) {
            fillStyle = '#F2CE7A';
            strokeStyle = '#FFF3CE';
            strokeWidth = 0.95;
          } else {
            // Active country when another country/region has focus -> deliberately subdued
            fillStyle = 'rgba(84, 70, 50, 0.46)';
            strokeStyle = 'rgba(166, 142, 102, 0.24)';
            strokeWidth = 0.55;
          }
        }

        ctx.fillStyle = fillStyle;
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = strokeWidth;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';
        if (useFocusGlow) {
          ctx.shadowColor = 'rgba(255, 224, 145, 0.85)';
          ctx.shadowBlur = 12;
        }

        for (const ring of feat.rings) {
          const n = ring.length;
          if (n < 3) continue;

          let visibleCount = 0;
          const pts3d: Array<{ vx: number; vy: number; vz: number }> = new Array(n);
          for (let i = 0; i < n; i += 1) {
            const p = projectPoint(ring[i][0], ring[i][1], rot.lon, rot.lat);
            pts3d[i] = p;
            if (p.vz >= 0) visibleCount += 1;
          }

          if (visibleCount === 0) continue;

          if (visibleCount === n) {
            ctx.beginPath();
            ctx.moveTo(cx + pts3d[0].vx * R, cy - pts3d[0].vy * R);
            for (let i = 1; i < n; i += 1) {
              ctx.lineTo(cx + pts3d[i].vx * R, cy - pts3d[i].vy * R);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            continue;
          }

          // Exact 3D hemisphere horizon clipping (vz >= 0) with smooth circular limb bridging
          const clipped: Array<[number, number]> = [];
          let lastExit: { vx: number; vy: number } | null = null;
          let firstEnter: { vx: number; vy: number } | null = null;

          const pushRimArc = (from: { vx: number; vy: number }, to: { vx: number; vy: number }) => {
            const a1 = Math.atan2(from.vy, from.vx);
            const a2 = Math.atan2(to.vy, to.vx);
            let da = a2 - a1;
            while (da > Math.PI) da -= Math.PI * 2;
            while (da < -Math.PI) da += Math.PI * 2;
            const steps = Math.max(1, Math.ceil(Math.abs(da) / 0.07));
            for (let s = 1; s < steps; s += 1) {
              const ang = a1 + (da * s) / steps;
              clipped.push([cx + Math.cos(ang) * R, cy - Math.sin(ang) * R]);
            }
          };

          for (let i = 0; i < n; i += 1) {
            const p1 = pts3d[i];
            const p2 = pts3d[(i + 1) % n];
            const in1 = p1.vz >= 0;
            const in2 = p2.vz >= 0;

            if (in1 && in2) {
              clipped.push([cx + p2.vx * R, cy - p2.vy * R]);
            } else if (in1 && !in2) {
              const t = p1.vz / (p1.vz - p2.vz);
              const ix = p1.vx + (p2.vx - p1.vx) * t;
              const iy = p1.vy + (p2.vy - p1.vy) * t;
              const len = Math.hypot(ix, iy) || 1;
              const nx = ix / len;
              const ny = iy / len;
              clipped.push([cx + nx * R, cy - ny * R]);
              lastExit = { vx: nx, vy: ny };
            } else if (!in1 && in2) {
              const t = p1.vz / (p1.vz - p2.vz);
              const ix = p1.vx + (p2.vx - p1.vx) * t;
              const iy = p1.vy + (p2.vy - p1.vy) * t;
              const len = Math.hypot(ix, iy) || 1;
              const nx = ix / len;
              const ny = iy / len;
              if (lastExit) {
                pushRimArc(lastExit, { vx: nx, vy: ny });
                lastExit = null;
              } else if (!firstEnter) {
                firstEnter = { vx: nx, vy: ny };
              }
              clipped.push([cx + nx * R, cy - ny * R]);
              clipped.push([cx + p2.vx * R, cy - p2.vy * R]);
            }
          }

          if (lastExit && firstEnter) {
            pushRimArc(lastExit, firstEnter);
          }

          if (clipped.length < 3) continue;

          ctx.beginPath();
          ctx.moveTo(clipped[0][0], clipped[0][1]);
          for (let i = 1; i < clipped.length; i += 1) {
            ctx.lineTo(clipped[i][0], clipped[i][1]);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }

        if (useFocusGlow) {
          ctx.shadowBlur = 0;
        }
      }

      // 4b. Shimmering Golden City-Light Coastal & Urban Sparkles (bright on focused markets)
      for (const dot of curCityLights) {
        const { vx, vy, vz } = projectPoint(dot.lon, dot.lat, rot.lon, rot.lat);
        if (vz <= 0.04) continue;
        const px = cx + vx * R;
        const py = cy - vy * R;
        const isDotFocused = Boolean(dot.cc && dot.cc === singleFocusedCC);
        const isDotInFilter =
          dot.active &&
          !hasSingleFocus &&
          (!curFilteredSet || Boolean(dot.cc && curFilteredSet.has(dot.cc)));

        ctx.beginPath();
        ctx.arc(px, py, isDotFocused ? dot.size * 1.25 : dot.size, 0, Math.PI * 2);
        if (isDotFocused) {
          ctx.fillStyle = `rgba(255, 252, 235, ${Math.min(1, dot.alpha * 1.3)})`;
        } else if (isDotInFilter) {
          ctx.fillStyle = `rgba(255, 244, 206, ${dot.alpha})`;
        } else {
          ctx.fillStyle = `rgba(190, 175, 145, ${dot.active ? 0.14 : 0.08})`;
        }
        ctx.fill();
      }

      // 5. Clean Outer-Edge Atmospheric Rim Light (no inner shadow ring)
      const limbRim = ctx.createRadialGradient(cx, cy, R * 0.88, cx, cy, R);
      limbRim.addColorStop(0, 'rgba(255, 255, 255, 0)');
      limbRim.addColorStop(0.7, 'rgba(222, 174, 84, 0.22)');
      limbRim.addColorStop(1, 'rgba(255, 245, 214, 0.72)');
      ctx.fillStyle = limbRim;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 6. Luminous Cream-Gold Outer Glass Rim Stroke
      ctx.strokeStyle = 'rgba(255, 240, 200, 0.85)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // 7. Luminous Parabolic Golden Corridor Network Arcs
      const arcPhase = (now * 0.00085) % 1;
      for (const arc of curArcs) {
        const arcPts: Array<{ x: number; y: number; vz: number }> = [];
        for (let i = 0; i < arc.samples.length; i += 1) {
          const [lon, lat] = arc.samples[i];
          const { vx, vy, vz } = projectPoint(lon, lat, rot.lon, rot.lat);
          const t = i / (arc.samples.length - 1);
          const lift = 1 + Math.sin(t * Math.PI) * 0.13;
          arcPts.push({
            x: cx + vx * R * lift,
            y: cy - vy * R * lift,
            vz,
          });
        }

        const isFocusedArc =
          curSelectedCC === arc.from ||
          curSelectedCC === arc.to ||
          hoveredCCRef.current === arc.from ||
          hoveredCCRef.current === arc.to ||
          (curFilteredSet ? curFilteredSet.has(arc.from) || curFilteredSet.has(arc.to) : false);

        const traceArcPath = () => {
          ctx.beginPath();
          let drawing = false;
          for (const pt of arcPts) {
            if (pt.vz > -0.04) {
              if (!drawing) {
                ctx.moveTo(pt.x, pt.y);
                drawing = true;
              } else {
                ctx.lineTo(pt.x, pt.y);
              }
            } else {
              drawing = false;
            }
          }
        };

        // Soft golden outer glow stroke
        traceArcPath();
        ctx.strokeStyle = isFocusedArc
          ? 'rgba(255, 226, 150, 0.4)'
          : hasSingleFocus
            ? 'rgba(214, 175, 100, 0.06)'
            : 'rgba(240, 194, 110, 0.18)';
        ctx.lineWidth = isFocusedArc ? 4.2 : 2.5;
        ctx.stroke();

        // Crisp luminous inner filament
        traceArcPath();
        ctx.strokeStyle = isFocusedArc
          ? 'rgba(255, 250, 228, 0.98)'
          : hasSingleFocus
            ? 'rgba(214, 175, 100, 0.22)'
            : 'rgba(255, 224, 148, 0.72)';
        ctx.lineWidth = isFocusedArc ? 1.8 : 1.0;
        ctx.stroke();

        // Travelling light pulse along arc
        const pulseIdx = Math.min(arcPts.length - 1, Math.floor(arcPhase * (arcPts.length - 1)));
        const pulsePt = arcPts[pulseIdx];
        if (pulsePt && pulsePt.vz > 0.08) {
          const pGlow = ctx.createRadialGradient(
            pulsePt.x,
            pulsePt.y,
            0,
            pulsePt.x,
            pulsePt.y,
            isFocusedArc ? 7 : 5,
          );
          pGlow.addColorStop(0, '#FFFFFF');
          pGlow.addColorStop(0.45, 'rgba(255, 226, 145, 0.85)');
          pGlow.addColorStop(1, 'rgba(255, 210, 110, 0)');
          ctx.fillStyle = pGlow;
          ctx.beginPath();
          ctx.arc(pulsePt.x, pulsePt.y, isFocusedArc ? 7 : 5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 8. Luminous Golden Starburst Hub Nodes
      const pulsePhase = (now % 2200) / 2200;
      const nextProjected: typeof projectedMarkersRef.current = [];

      for (const m of curMarkers) {
        const { vx, vy, vz } = projectPoint(m.lon, m.lat, rot.lon, rot.lat);
        if (vz <= 0.05) continue;

        const px = cx + vx * R;
        const py = cy - vy * R;
        const isSel = m.cc === curSelectedCC || m.cc === hoveredCCRef.current;
        const inFilter = !hasSingleFocus && (!curFilteredSet || curFilteredSet.has(m.cc));
        const haloRadius = isSel ? 21 : inFilter ? 14 : 7.5;

        // Animated selection / active ripple ring
        if (isSel) {
          const rippleR = 9 + pulsePhase * 16;
          ctx.beginPath();
          ctx.arc(px, py, rippleR, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 248, 220, ${(1 - pulsePhase) * 0.88})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Multi-stop radial golden starburst glow
        const starGlow = ctx.createRadialGradient(px, py, 0, px, py, haloRadius);
        if (isSel) {
          starGlow.addColorStop(0, '#FFFFFF');
          starGlow.addColorStop(0.28, 'rgba(255, 245, 200, 0.98)');
          starGlow.addColorStop(0.62, 'rgba(246, 194, 88, 0.52)');
          starGlow.addColorStop(1, 'rgba(214, 149, 47, 0)');
        } else if (inFilter) {
          starGlow.addColorStop(0, '#FFFDF5');
          starGlow.addColorStop(0.22, 'rgba(255, 232, 165, 0.9)');
          starGlow.addColorStop(0.55, 'rgba(229, 174, 72, 0.35)');
          starGlow.addColorStop(1, 'rgba(214, 149, 47, 0)');
        } else {
          starGlow.addColorStop(0, 'rgba(220, 195, 145, 0.38)');
          starGlow.addColorStop(0.45, 'rgba(180, 130, 55, 0.12)');
          starGlow.addColorStop(1, 'rgba(214, 149, 47, 0)');
        }

        ctx.fillStyle = starGlow;
        ctx.beginPath();
        ctx.arc(px, py, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp bright center core
        ctx.beginPath();
        ctx.arc(px, py, isSel ? 3.8 : inFilter ? 2.6 : 1.4, 0, Math.PI * 2);
        ctx.fillStyle = isSel || inFilter ? '#FFFFFF' : 'rgba(220, 195, 145, 0.42)';
        ctx.fill();

        if (isSel) {
          ctx.beginPath();
          ctx.arc(px, py, 7.5, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.lineWidth = 1.2;
          ctx.stroke();
        }

        nextProjected.push({
          cc: m.cc,
          name: m.name,
          count: m.count,
          x: px,
          y: py,
          r: haloRadius,
        });
      }

      projectedMarkersRef.current = nextProjected;
      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, []);

  const findHitMarker = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    let closest: (typeof projectedMarkersRef.current)[number] | null = null;
    let bestDist = 22;
    for (const m of projectedMarkersRef.current) {
      const d = Math.hypot(m.x - x, m.y - y);
      if (d < bestDist) {
        bestDist = d;
        closest = m;
      }
    }
    return closest;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    targetRotRef.current = null;
    dragRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      startLon: rotRef.current.lon,
      startLat: rotRef.current.lat,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (drag.active) {
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (Math.hypot(dx, dy) > 4) {
        drag.moved = true;
      }
      const sensitivity = 0.0052;
      rotRef.current.lon = drag.startLon - dx * sensitivity;
      rotRef.current.lat = Math.max(
        -55 * DEG2RAD,
        Math.min(60 * DEG2RAD, drag.startLat + dy * sensitivity),
      );
      setHoverTip(null);
      return;
    }

    const hit = findHitMarker(e.clientX, e.clientY);
    if (hit) {
      hoveredCCRef.current = hit.cc;
      setHoverTip({
        cc: hit.cc,
        name: hit.name,
        count: hit.count,
        x: hit.x,
        y: hit.y,
      });
    } else {
      hoveredCCRef.current = null;
      setHoverTip(null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasMoved = dragRef.current.moved;
    dragRef.current.active = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (!wasMoved) {
      const hit = findHitMarker(e.clientX, e.clientY);
      if (hit) {
        onSelectCountry(hit.cc);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative h-[340px] sm:h-[440px] lg:h-[500px] w-full select-none"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={() => {
          dragRef.current.active = false;
          hoveredCCRef.current = null;
          setHoverTip(null);
        }}
        className={`h-full w-full touch-none ${
          hoverTip ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
        }`}
        aria-label="Interactive 3D rotating global opportunity globe"
      />

      {hoverTip && (
        <div
          className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-xl border border-[#D6952F]/45 bg-[#061B36]/95 px-3 py-1.5 text-xs font-bold text-white shadow-xl backdrop-blur-md whitespace-nowrap"
          style={{ left: hoverTip.x, top: Math.max(12, hoverTip.y - 16) }}
        >
          <span>{COUNTRY_FLAGS[hoverTip.cc] || '🌐'} </span>
          <span>{hoverTip.name}</span>
          <span className="ml-1.5 text-[#F6D58A]">
            · {hoverTip.count} {hoverTip.count === 1 ? 'role' : 'roles'}
          </span>
        </div>
      )}
    </div>
  );
}
