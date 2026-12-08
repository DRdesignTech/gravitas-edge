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
  targetFocus: { cc?: string; ccs?: string[]; lonDeg?: number; latDeg?: number; nonce: number } | null;
  autoSpin: boolean;
  onSelectCountry: (cc: string) => void;
}

const CORRIDOR_PAIRS: readonly [string, string][] = [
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

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

/** Convert worldMapData 960x470 coordinates into [lonRad, latRad]. */
function xyToLonLatRad(x: number, y: number): [number, number] {
  const lonDeg = (x / 960) * 360 - 180;
  const latDeg = Math.max(-85, Math.min(85, (268 - y) / 2.95));
  return [lonDeg * DEG2RAD, latDeg * DEG2RAD];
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
  const p1 = [
    Math.cos(lat1) * Math.cos(lon1),
    Math.cos(lat1) * Math.sin(lon1),
    Math.sin(lat1),
  ];
  const p2 = [
    Math.cos(lat2) * Math.cos(lon2),
    Math.cos(lat2) * Math.sin(lon2),
    Math.sin(lat2),
  ];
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

  // Start centered neutrally near Atlantic/EMEA Meridian so all continents rotate evenly into view
  const rotRef = useRef<{ lon: number; lat: number }>({
    lon: 10 * DEG2RAD,
    lat: 20 * DEG2RAD,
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
    byCC,
    markerCoords,
    activeArcs,
    selectedCC,
    filteredSet,
    autoSpin,
  });
  renderStateRef.current = {
    features,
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
        byCC: curByCC,
        markerCoords: curMarkers,
        activeArcs: curArcs,
        selectedCC: curSelectedCC,
        filteredSet: curFilteredSet,
        autoSpin: curAutoSpin,
      } = renderStateRef.current;
      const rot = rotRef.current;

      // Smoothly spin toward clicked filter/country target OR gently auto-rotate
      if (!dragRef.current.active) {
        if (targetRotRef.current) {
          let dLon = targetRotRef.current.lon - rot.lon;
          while (dLon > Math.PI) dLon -= Math.PI * 2;
          while (dLon < -Math.PI) dLon += Math.PI * 2;
          const dLat = targetRotRef.current.lat - rot.lat;

          rot.lon += dLon * 0.1;
          rot.lat += dLat * 0.1;

          if (Math.abs(dLon) < 0.002 && Math.abs(dLat) < 0.002) {
            rot.lon = targetRotRef.current.lon;
            rot.lat = targetRotRef.current.lat;
            targetRotRef.current = null;
          }
        } else if (curAutoSpin && !hoveredCCRef.current) {
          rot.lon += 0.0018;
        }
      }

      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const R = Math.min(width, height) * 0.43;

      // 1. Subtle Gravitas navy-and-gold orbital aura halo around orb
      const outerGlow = ctx.createRadialGradient(cx, cy, R * 0.88, cx, cy, R * 1.18);
      outerGlow.addColorStop(0, 'rgba(214, 149, 47, 0.22)');
      outerGlow.addColorStop(0.5, 'rgba(6, 27, 54, 0.14)');
      outerGlow.addColorStop(1, 'rgba(6, 27, 54, 0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // 2. Royal Gravitas Navy Ocean Sphere Base
      const sphereGrad = ctx.createRadialGradient(
        cx - R * 0.3,
        cy - R * 0.32,
        R * 0.08,
        cx,
        cy,
        R,
      );
      sphereGrad.addColorStop(0, '#163C6E');
      sphereGrad.addColorStop(0.58, '#0A2548');
      sphereGrad.addColorStop(1, '#041226');

      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = sphereGrad;
      ctx.fill();
      ctx.clip();

      // 3. Subtle Champagne-Gold Spherical Lat/Lon Graticule Lines
      ctx.strokeStyle = 'rgba(240, 194, 123, 0.12)';
      ctx.lineWidth = 0.75;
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
        for (let latDeg = -84; latDeg <= 84; latDeg += 6) {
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

      // 4. Country Landmasses
      for (const feat of curFeatures) {
        const stat = feat.cc ? curByCC[feat.cc] : undefined;
        const isSelected = Boolean(feat.cc && feat.cc === curSelectedCC);
        const isHovered = Boolean(feat.cc && feat.cc === hoveredCCRef.current);
        const inAppliedFilter = !curFilteredSet || Boolean(feat.cc && curFilteredSet.has(feat.cc));

        let fillStyle = '#1B3B66';
        let strokeStyle = 'rgba(6, 27, 54, 0.85)';
        let strokeWidth = 0.65;

        if (stat) {
          if (isSelected || isHovered) {
            fillStyle = '#FFF7DF';
            strokeStyle = '#FFFFFF';
            strokeWidth = 1.3;
          } else if (inAppliedFilter) {
            // Equal visual treatment for every active hiring country matching the applied filter
            fillStyle = '#D6952F';
            strokeStyle = '#F6D58A';
            strokeWidth = 0.85;
          } else {
            // Muted tone for active countries outside the currently filtered region/selection
            fillStyle = '#5B4E38';
            strokeStyle = 'rgba(214, 149, 47, 0.35)';
            strokeWidth = 0.65;
          }
        }

        ctx.fillStyle = fillStyle;
        ctx.strokeStyle = strokeStyle;
        ctx.lineWidth = strokeWidth;

        for (const ring of feat.rings) {
          let visibleCount = 0;
          const projected: Array<[number, number]> = [];
          for (let i = 0; i < ring.length; i += 1) {
            const [lon, lat] = ring[i];
            const { vx, vy, vz } = projectPoint(lon, lat, rot.lon, rot.lat);
            if (vz > -0.1) visibleCount += 1;

            if (vz >= 0) {
              projected.push([cx + vx * R, cy - vy * R]);
            } else {
              // Clamp horizon-crossing points cleanly to sphere silhouette edge
              const len = Math.hypot(vx, vy) || 1;
              projected.push([cx + (vx / len) * R, cy - (vy / len) * R]);
            }
          }

          if (visibleCount === 0 || projected.length < 3) continue;

          ctx.beginPath();
          ctx.moveTo(projected[0][0], projected[0][1]);
          for (let i = 1; i < projected.length; i += 1) {
            ctx.lineTo(projected[i][0], projected[i][1]);
          }
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }

      // 5. Spherical Limb Vignette & Specular Rim
      const limbShadow = ctx.createRadialGradient(
        cx - R * 0.25,
        cy - R * 0.25,
        R * 0.6,
        cx,
        cy,
        R,
      );
      limbShadow.addColorStop(0, 'rgba(255,255,255,0)');
      limbShadow.addColorStop(0.82, 'rgba(6,27,54,0.22)');
      limbShadow.addColorStop(1, 'rgba(4,16,34,0.68)');
      ctx.fillStyle = limbShadow;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // 6. Thin Outer Orbital Atmosphere Ring
      ctx.strokeStyle = 'rgba(214, 149, 47, 0.45)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // 7. Elevated Great-Circle Flight Arcs across Front Hemisphere
      const arcPhase = (now * 0.00055) % 1;
      for (const arc of curArcs) {
        const arcPts: Array<{ x: number; y: number; vz: number }> = [];
        for (let i = 0; i < arc.samples.length; i += 1) {
          const [lon, lat] = arc.samples[i];
          const { vx, vy, vz } = projectPoint(lon, lat, rot.lon, rot.lat);
          // Slight altitude lift near middle of arc
          const t = i / (arc.samples.length - 1);
          const lift = 1 + Math.sin(t * Math.PI) * 0.075;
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
        ctx.strokeStyle = isFocusedArc
          ? 'rgba(255, 247, 223, 0.92)'
          : 'rgba(240, 194, 123, 0.42)';
        ctx.lineWidth = isFocusedArc ? 1.85 : 1.15;
        ctx.stroke();

        // Travelling light pulse along arc
        const pulseIdx = Math.min(
          arcPts.length - 1,
          Math.floor(arcPhase * (arcPts.length - 1)),
        );
        const pulsePt = arcPts[pulseIdx];
        if (pulsePt && pulsePt.vz > 0.08) {
          ctx.beginPath();
          ctx.arc(pulsePt.x, pulsePt.y, isFocusedArc ? 3 : 2.1, 0, Math.PI * 2);
          ctx.fillStyle = isFocusedArc ? '#FFFFFF' : '#F6D58A';
          ctx.fill();
        }
      }

      // 8. Front-Hemisphere Interactive Country Beacons
      const pulsePhase = ((now % 2200) / 2200);
      const nextProjected: typeof projectedMarkersRef.current = [];

      for (const m of curMarkers) {
        const { vx, vy, vz } = projectPoint(m.lon, m.lat, rot.lon, rot.lat);
        if (vz <= 0.06) continue;

        const px = cx + vx * R;
        const py = cy - vy * R;
        const isSel = m.cc === curSelectedCC || m.cc === hoveredCCRef.current;
        const inFilter = !curFilteredSet || curFilteredSet.has(m.cc);
        const badgeR = isSel ? 12.5 : 10.5;

        // Animated pulse ring for active/filtered markers
        if (isSel || inFilter) {
          const haloR = badgeR + pulsePhase * 12;
          ctx.beginPath();
          ctx.arc(px, py, haloR, 0, Math.PI * 2);
          ctx.strokeStyle = isSel
            ? `rgba(255, 247, 223, ${(1 - pulsePhase) * 0.8})`
            : `rgba(246, 213, 138, ${(1 - pulsePhase) * 0.48})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }

        // Beacon core circle
        ctx.beginPath();
        ctx.arc(px, py, badgeR, 0, Math.PI * 2);
        ctx.fillStyle = isSel ? '#F6D58A' : inFilter ? '#061B36' : 'rgba(6, 27, 54, 0.58)';
        ctx.fill();
        ctx.strokeStyle = isSel ? '#FFFFFF' : inFilter ? '#D6952F' : 'rgba(214, 149, 47, 0.45)';
        ctx.lineWidth = isSel ? 2 : 1.5;
        ctx.stroke();

        // Role count text inside beacon
        ctx.fillStyle = isSel ? '#061B36' : inFilter ? '#F6D58A' : 'rgba(246, 213, 138, 0.65)';
        ctx.font = `700 ${badgeR >= 12 ? 10 : 9}px Poppins, system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(String(m.count), px, py + 0.5);

        nextProjected.push({ cc: m.cc, name: m.name, count: m.count, x: px, y: py, r: badgeR });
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

  const displayLon = Math.round(((rotRef.current.lon * RAD2DEG + 540) % 360) - 180);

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

      {/* Subtle Orbital Drag Hint */}
      {/* <div className="pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-[#D6952F]/25 bg-[#061B36]/85 px-3 py-1 text-[10.5px] font-medium text-[#F0C27B] backdrop-blur-sm whitespace-nowrap shadow-sm">
        Drag to spin 3D globe · Click any beacon ({Math.abs(displayLon)}°
        {displayLon >= 0 ? 'E' : 'W'})
      </div> */}
    </div>
  );
}
