'use client';

import { useEffect, useMemo, useRef } from 'react';
import { WORLD_MAP_PATHS } from './worldMapData';

const DEG2RAD = Math.PI / 180;
const MERC_SCALE = 151.5;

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

function drawLandPolygons(
  ctx: CanvasRenderingContext2D,
  ringsList: Array<Array<Array<[number, number]>>>,
  cx: number,
  cy: number,
  R: number,
  rotLon: number,
  rotLat: number,
) {
  for (const rings of ringsList) {
    for (const ring of rings) {
      const n = ring.length;
      if (n < 3) continue;

      let visibleCount = 0;
      const pts3d: Array<{ vx: number; vy: number; vz: number }> = new Array(n);
      for (let i = 0; i < n; i += 1) {
        const p = projectPoint(ring[i][0], ring[i][1], rotLon, rotLat);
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
        continue;
      }

      const clipped: Array<[number, number]> = [];
      let lastExit: { vx: number; vy: number } | null = null;
      let firstEnter: { vx: number; vy: number } | null = null;

      const pushRimArc = (from: { vx: number; vy: number }, to: { vx: number; vy: number }) => {
        const a1 = Math.atan2(from.vy, from.vx);
        const a2 = Math.atan2(to.vy, to.vx);
        let da = a2 - a1;
        while (da > Math.PI) da -= Math.PI * 2;
        while (da < -Math.PI) da += Math.PI * 2;
        const steps = Math.max(1, Math.ceil(Math.abs(da) / 0.08));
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
    }
  }
}

function buildHalftonePattern(
  ctx: CanvasRenderingContext2D,
  isDark: boolean,
): CanvasPattern | null {
  const tile = document.createElement('canvas');
  tile.width = 4;
  tile.height = 4;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  tctx.clearRect(0, 0, 4, 4);
  tctx.fillStyle = isDark ? 'rgba(240, 194, 123, 0.92)' : 'rgba(184, 130, 42, 0.95)';
  tctx.beginPath();
  tctx.arc(1.1, 1.1, 0.95, 0, Math.PI * 2);
  tctx.arc(3.1, 3.1, 0.85, 0, Math.PI * 2);
  tctx.fill();

  return ctx.createPattern(tile, 'repeat');
}

interface DottedGoldGlobeProps {
  className?: string;
}

/**
 * 3D orthographic champagne-gold halftone globe rendered from exact 50m world-atlas + India coordinates.
 */
export default function DottedGoldGlobe({ className = '' }: DottedGoldGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const landRings = useMemo(() => {
    return WORLD_MAP_PATHS.map((p) => parseSvgRings(p.d));
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const scratch = document.createElement('canvas');
    const sctx = scratch.getContext('2d');
    if (!sctx) return;

    let rafId = 0;
    let dpr = 1;
    let size = 236;
    // Start centered over the Atlantic / Prime Meridian so Americas + EMEA + Asia appear symmetrically like the reference crest
    let rotLon = -18 * DEG2RAD;
    const rotLat = 18 * DEG2RAD;
    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      size = Math.max(180, Math.round(rect.width || 236));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      scratch.width = canvas.width;
      scratch.height = canvas.height;
    };

    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    ro?.observe(canvas);

    const lightPattern = buildHalftonePattern(sctx, false);
    const darkPattern = buildHalftonePattern(sctx, true);

    let lastTime = performance.now();

    const renderFrame = (now: number) => {
      const dt = Math.min(48, Math.max(0, now - lastTime));
      lastTime = now;
      if (!reduceMotion) {
        rotLon += dt * 0.00014;
      }

      const isDark = document.documentElement.classList.contains('dark');
      const cx = size / 2;
      const cy = size / 2;
      const R = size * 0.492;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // 1. Spherical 3D surface base (bright warm pearl center -> golden champagne rim shading)
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      const sphereGrad = ctx.createRadialGradient(cx, cy - R * 0.06, R * 0.08, cx, cy, R);
      if (isDark) {
        sphereGrad.addColorStop(0, '#142C4E');
        sphereGrad.addColorStop(0.58, '#0D1E38');
        sphereGrad.addColorStop(0.86, '#1B3458');
        sphereGrad.addColorStop(1, '#2D4363');
      } else {
        sphereGrad.addColorStop(0, '#FFFFFF');
        sphereGrad.addColorStop(0.46, '#FCF8EE');
        sphereGrad.addColorStop(0.76, '#F5E7C6');
        sphereGrad.addColorStop(0.92, '#E7C88B');
        sphereGrad.addColorStop(1, '#D6AC60');
      }
      ctx.fillStyle = sphereGrad;
      ctx.fillRect(0, 0, size, size);

      // 2. Subtle spherical latitude/longitude graticule arcs
      ctx.strokeStyle = isDark ? 'rgba(240, 194, 123, 0.14)' : 'rgba(200, 148, 62, 0.16)';
      ctx.lineWidth = 0.65;
      for (let latDeg = -60; latDeg <= 60; latDeg += 30) {
        const lat = latDeg * DEG2RAD;
        ctx.beginPath();
        let started = false;
        for (let lonDeg = -180; lonDeg <= 180; lonDeg += 6) {
          const { vx, vy, vz } = projectPoint(lonDeg * DEG2RAD, lat, rotLon, rotLat);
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
          const { vx, vy, vz } = projectPoint(lon, latDeg * DEG2RAD, rotLon, rotLat);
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

      // 3. Draw 100% accurate 3D orthographically projected landmasses into scratch canvas, then mask with halftone gold dots
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.globalCompositeOperation = 'source-over';
      sctx.clearRect(0, 0, size, size);
      sctx.fillStyle = '#000000';
      drawLandPolygons(sctx, landRings, cx, cy, R, rotLon, rotLat);

      sctx.globalCompositeOperation = 'source-in';
      const dotPattern = isDark ? darkPattern : lightPattern;
      if (dotPattern) {
        sctx.fillStyle = dotPattern;
        sctx.fillRect(0, 0, size, size);
      }

      // Warm spherical edge depth on dotted landmasses so rim continents look rich burnished gold
      sctx.globalCompositeOperation = 'source-atop';
      const landRimShade = sctx.createRadialGradient(cx, cy, R * 0.25, cx, cy, R);
      if (isDark) {
        landRimShade.addColorStop(0, 'rgba(255, 240, 200, 0.12)');
        landRimShade.addColorStop(0.75, 'rgba(214, 149, 47, 0.28)');
        landRimShade.addColorStop(1, 'rgba(180, 118, 28, 0.55)');
      } else {
        landRimShade.addColorStop(0, 'rgba(235, 195, 115, 0.22)');
        landRimShade.addColorStop(0.7, 'rgba(194, 136, 42, 0.34)');
        landRimShade.addColorStop(1, 'rgba(145, 92, 18, 0.58)');
      }
      sctx.fillStyle = landRimShade;
      sctx.fillRect(0, 0, size, size);
      sctx.globalCompositeOperation = 'source-over';

      // Composite dotted continents onto globe
      ctx.drawImage(scratch, 0, 0, size, size);

      // 4. Inner center pearl scrim so overlaid typography stays effortless to read
      const textScrim = ctx.createRadialGradient(cx, cy, R * 0.14, cx, cy, R * 0.88);
      if (isDark) {
        textScrim.addColorStop(0, 'rgba(12, 30, 56, 0.92)');
        textScrim.addColorStop(0.55, 'rgba(12, 30, 56, 0.65)');
        textScrim.addColorStop(1, 'rgba(12, 30, 56, 0)');
      } else {
        textScrim.addColorStop(0, 'rgba(255, 253, 249, 0.92)');
        textScrim.addColorStop(0.52, 'rgba(255, 252, 244, 0.62)');
        textScrim.addColorStop(0.84, 'rgba(252, 246, 232, 0.12)');
        textScrim.addColorStop(1, 'rgba(252, 246, 232, 0)');
      }
      ctx.fillStyle = textScrim;
      ctx.fillRect(0, 0, size, size);

      // 5. Delicate champagne-gold inner rim shadow for 3D depth
      const innerRim = ctx.createRadialGradient(cx, cy, R * 0.78, cx, cy, R);
      innerRim.addColorStop(0, 'rgba(200, 148, 62, 0)');
      innerRim.addColorStop(1, isDark ? 'rgba(240, 194, 123, 0.24)' : 'rgba(184, 130, 42, 0.28)');
      ctx.fillStyle = innerRim;
      ctx.fillRect(0, 0, size, size);

      ctx.restore();

      // 6. Crisp metallic gold outer sphere ring
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(240, 194, 123, 0.45)' : 'rgba(200, 148, 62, 0.65)';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      if (!reduceMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [landRings]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none h-full w-full rounded-full ${className}`}
    />
  );
}
