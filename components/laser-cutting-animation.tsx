"use client";

import React, { useEffect, useState, useRef } from "react";

interface LaserCuttingAnimationProps {
  title?: string;
  variant?: "transition" | "searching";
  onFinish?: () => void;
  durationMs?: number;
}

interface CutOperation {
  id: number;
  d: string;
  tStart: number; // 0 to 1
  tEnd: number;   // 0 to 1
}

// 4 Cortes Secuenciales:
// 1. Perforación Izquierda
// 2. Perforación Derecha
// 3. Orificio Central
// 4. Perímetro Exterior de la pieza
const OPERATIONS: CutOperation[] = [
  {
    id: 1,
    d: "M 160 126 A 24 24 0 1 1 159.9 126 Z",
    tStart: 0.02,
    tEnd: 0.22,
  },
  {
    id: 2,
    d: "M 440 126 A 24 24 0 1 1 439.9 126 Z",
    tStart: 0.28,
    tEnd: 0.48,
  },
  {
    id: 3,
    d: "M 300 114 A 36 36 0 1 1 299.9 114 Z",
    tStart: 0.54,
    tEnd: 0.74,
  },
  {
    id: 4,
    d: "M 120 75 L 480 75 L 520 115 L 520 185 L 480 225 L 120 225 L 80 185 L 80 115 Z",
    tStart: 0.79,
    tEnd: 0.98,
  },
];

export default function LaserCuttingAnimation({
  title = "Aguarde unos instantes...",
  onFinish,
  durationMs = 2400,
}: LaserCuttingAnimationProps) {
  const [headPos, setHeadPos] = useState({ x: 160, y: 126 });
  const [isFiring, setIsFiring] = useState(false);
  const [stageProgresses, setStageProgresses] = useState<number[]>([0, 0, 0, 0]);

  // Referencias a los paths SVG para medir sus longitudes reales
  const pathRefs = useRef<(SVGPathElement | null)[]>([]);
  const pathLengths = useRef<number[]>([150.8, 150.8, 226.2, 1086]);

  useEffect(() => {
    // Medir longitudes reales exactas de cada path
    pathRefs.current.forEach((el, idx) => {
      if (el) {
        pathLengths.current[idx] = el.getTotalLength();
      }
    });

    const startTime = performance.now();
    let animId: number;

    const animate = (time: number) => {
      const elapsed = time - startTime;
      const t = Math.min(1, elapsed / durationMs);

      let currentHead = { ...headPos };
      let firing = false;
      const newProgresses = [0, 0, 0, 0];

      for (let i = 0; i < OPERATIONS.length; i++) {
        const op = OPERATIONS[i];
        const pathEl = pathRefs.current[i];
        const totalLen = pathLengths.current[i] || (pathEl ? pathEl.getTotalLength() : 200);

        if (t < op.tStart) {
          newProgresses[i] = 0;
        } else if (t >= op.tStart && t <= op.tEnd) {
          firing = true;
          const stageT = (t - op.tStart) / (op.tEnd - op.tStart);
          newProgresses[i] = stageT;

          if (pathEl) {
            const currentLen = stageT * totalLen;
            const pt = pathEl.getPointAtLength(currentLen);
            currentHead = { x: pt.x, y: pt.y };
          }
        } else {
          newProgresses[i] = 1;
        }
      }

      // Desplazamiento rápido G00 con láser apagado entre figuras
      if (!firing) {
        if (t < OPERATIONS[0].tStart) {
          const startPt = pathRefs.current[0]?.getPointAtLength(0) || { x: 160, y: 126 };
          currentHead = { x: startPt.x, y: startPt.y };
        } else if (t > OPERATIONS[0].tEnd && t < OPERATIONS[1].tStart) {
          const pPrev = pathRefs.current[0]?.getPointAtLength(pathLengths.current[0]) || { x: 160, y: 126 };
          const pNext = pathRefs.current[1]?.getPointAtLength(0) || { x: 440, y: 126 };
          const interT = (t - OPERATIONS[0].tEnd) / (OPERATIONS[1].tStart - OPERATIONS[0].tEnd);
          currentHead = {
            x: pPrev.x + (pNext.x - pPrev.x) * interT,
            y: pPrev.y + (pNext.y - pPrev.y) * interT,
          };
        } else if (t > OPERATIONS[1].tEnd && t < OPERATIONS[2].tStart) {
          const pPrev = pathRefs.current[1]?.getPointAtLength(pathLengths.current[1]) || { x: 440, y: 126 };
          const pNext = pathRefs.current[2]?.getPointAtLength(0) || { x: 300, y: 114 };
          const interT = (t - OPERATIONS[1].tEnd) / (OPERATIONS[2].tStart - OPERATIONS[1].tEnd);
          currentHead = {
            x: pPrev.x + (pNext.x - pPrev.x) * interT,
            y: pPrev.y + (pNext.y - pPrev.y) * interT,
          };
        } else if (t > OPERATIONS[2].tEnd && t < OPERATIONS[3].tStart) {
          const pPrev = pathRefs.current[2]?.getPointAtLength(pathLengths.current[2]) || { x: 300, y: 114 };
          const pNext = pathRefs.current[3]?.getPointAtLength(0) || { x: 120, y: 75 };
          const interT = (t - OPERATIONS[2].tEnd) / (OPERATIONS[3].tStart - OPERATIONS[2].tEnd);
          currentHead = {
            x: pPrev.x + (pNext.x - pPrev.x) * interT,
            y: pPrev.y + (pNext.y - pPrev.y) * interT,
          };
        } else if (t > OPERATIONS[3].tEnd) {
          const pEnd = pathRefs.current[3]?.getPointAtLength(pathLengths.current[3]) || { x: 120, y: 75 };
          currentHead = { x: pEnd.x, y: pEnd.y };
        }
      }

      setStageProgresses(newProgresses);
      setHeadPos(currentHead);
      setIsFiring(firing);

      if (t < 1) {
        animId = requestAnimationFrame(animate);
      } else {
        if (onFinish) {
          onFinish();
        }
      }
    };

    animId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animId);
  }, [durationMs, onFinish]);

  return (
    <div className="relative w-full my-6 overflow-hidden rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-xl text-slate-900">
      {/* Mensaje Limpio: "Aguarde unos instantes..." */}
      <div className="flex items-center justify-center gap-3 mb-4">
        <span className="relative flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75" />
          <span className="relative inline-flex rounded-full h-3 w-3 bg-sky-600" />
        </span>
        <h3 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
          {title}
        </h3>
      </div>

      {/* Mesa de Trabajo CNC: Simulación Pura de la Máquina Cortando Formas */}
      <div className="relative w-full h-[240px] sm:h-[300px] md:h-[340px] rounded-xl bg-slate-950 border border-slate-800 overflow-hidden shadow-inner flex items-center justify-center">
        {/* Rejilla de espadas metálicas */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "repeating-linear-gradient(90deg, #475569 0, #475569 2px, transparent 2px, transparent 24px), repeating-linear-gradient(0deg, #334155 0, #334155 1px, transparent 1px, transparent 24px)",
          }}
        />

        {/* SVG de la máquina y corte sincronizado */}
        <svg
          viewBox="0 0 600 300"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            <filter id="laserGlow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur1" />
              <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur2" />
              <feMerge>
                <feMergeNode in="blur2" />
                <feMergeNode in="blur1" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <linearGradient id="sheetMetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#1e293b" />
              <stop offset="50%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>

            <pattern id="brushedMetal" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M0 20 L40 20 M20 0 L20 40"
                stroke="#64748b"
                strokeWidth="0.5"
                opacity="0.3"
              />
            </pattern>
          </defs>

          {/* Plancha de chapa metálica base */}
          <rect
            x="40"
            y="30"
            width="520"
            height="240"
            rx="8"
            fill="url(#sheetMetalGrad)"
            stroke="#64748b"
            strokeWidth="2"
          />
          <rect
            x="40"
            y="30"
            width="520"
            height="240"
            rx="8"
            fill="url(#brushedMetal)"
            opacity="0.4"
          />

          {/* Marcas de referencia CNC */}
          <g opacity="0.3" stroke="#94a3b8" strokeWidth="0.8">
            <line x1="50" y1="40" x2="100" y2="40" />
            <line x1="50" y1="40" x2="50" y2="90" />
            <line x1="550" y1="260" x2="500" y2="260" />
            <line x1="550" y1="260" x2="550" y2="210" />
          </g>

          {/* Trayectorias guía previas (Vectores CAD a cortar) */}
          {OPERATIONS.map((op) => (
            <path
              key={`guide-${op.id}`}
              d={op.d}
              fill="none"
              stroke="#475569"
              strokeWidth="1.5"
              strokeDasharray="4 4"
              opacity="0.6"
            />
          ))}

          {/* Cortes incandescentes secuenciales (uno por uno) */}
          {OPERATIONS.map((op, idx) => {
            const p = stageProgresses[idx];
            const len = pathLengths.current[idx] || 200;
            const offset = len * (1 - p);
            const isCompleted = p >= 1;

            return (
              <g key={`cut-group-${op.id}`}>
                {/* Ranura cortada con haz láser de alta tecnología */}
                <path
                  ref={(el) => {
                    pathRefs.current[idx] = el;
                  }}
                  d={op.d}
                  fill={isCompleted && idx === 3 ? "rgba(14, 165, 233, 0.18)" : "none"}
                  stroke="#0ea5e9"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={len}
                  strokeDashoffset={offset}
                  filter="url(#laserGlow)"
                  opacity={p > 0 ? 1 : 0}
                />

                {/* Núcleo ultra brillante blanco en la incisión */}
                <path
                  d={op.d}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={len}
                  strokeDashoffset={offset}
                  opacity={p > 0 ? 1 : 0}
                />
              </g>
            );
          })}

          {/* Puente móvil X */}
          <g>
            <rect
              x={headPos.x - 7}
              y="15"
              width="14"
              height="270"
              rx="4"
              fill="#0f172a"
              stroke={isFiring ? "#0ea5e9" : "#475569"}
              strokeWidth="1.5"
              opacity="0.9"
            />
            <line
              x1={headPos.x}
              y1="18"
              x2={headPos.x}
              y2="282"
              stroke="#64748b"
              strokeWidth="2"
              strokeDasharray="2 3"
              opacity="0.7"
            />
          </g>

          {/* Cabezal Láser Móvil + Tobera + Haz + Chispas sincronizadas */}
          <g transform={`translate(${headPos.x}, ${headPos.y})`}>
            {/* Cuerpo del cabezal */}
            <rect
              x="-16"
              y="-38"
              width="32"
              height="34"
              rx="5"
              fill="#1e293b"
              stroke={isFiring ? "#0ea5e9" : "#64748b"}
              strokeWidth="1.8"
              filter="drop-shadow(0 4px 10px rgba(0,0,0,0.8))"
            />
            <line x1="-10" y1="-30" x2="10" y2="-30" stroke="#64748b" strokeWidth="2" />
            <line x1="-10" y1="-24" x2="10" y2="-24" stroke="#64748b" strokeWidth="2" />
            <line x1="-10" y1="-18" x2="10" y2="-18" stroke="#64748b" strokeWidth="2" />

            {/* LED del cabezal */}
            <circle cx="0" cy="-32" r="2.5" fill={isFiring ? "#0ea5e9" : "#475569"} />
            {isFiring && (
              <circle cx="0" cy="-32" r="4.5" fill="#0ea5e9" opacity="0.4" className="animate-ping" />
            )}

            {/* Boquilla cónica */}
            <polygon
              points="-8,-4 8,-4 3,0 -3,0"
              fill="#d97706"
              stroke="#b45309"
              strokeWidth="1"
            />

            {/* Anillo sensor Z */}
            <ellipse
              cx="0"
              cy="0"
              rx="9"
              ry="3.5"
              fill="none"
              stroke={isFiring ? "#0ea5e9" : "#64748b"}
              strokeWidth="1"
            />

            {/* Haz láser y chispas activas solo durante el corte */}
            {isFiring && (
              <>
                <circle cx="0" cy="0" r="4" fill="#ffffff" filter="drop-shadow(0 0 10px #ffffff)" />
                <circle cx="0" cy="0" r="9" fill="#0ea5e9" opacity="0.85" filter="url(#laserGlow)" />
                <circle cx="0" cy="0" r="18" fill="#38bdf8" opacity="0.4" className="animate-pulse" />

                {/* Chispas que vuelan desde el punto exacto */}
                <g opacity="0.95">
                  <circle cx="12" cy="-10" r="2" fill="#38bdf8" className="animate-ping" />
                  <circle cx="-14" cy="-8" r="1.8" fill="#ffffff" />
                  <circle cx="16" cy="12" r="2.4" fill="#0284c7" className="animate-pulse" />
                  <circle cx="-12" cy="14" r="1.8" fill="#7dd3fc" />
                  <circle cx="20" cy="-4" r="2.2" fill="#ffffff" />
                  <circle cx="-18" cy="4" r="1.5" fill="#0ea5e9" />
                  <circle cx="8" cy="18" r="2" fill="#38bdf8" />
                  <circle cx="-6" cy="-16" r="1.8" fill="#ffffff" />
                </g>
              </>
            )}

            {/* Punto guía atenuado durante el traslado G00 */}
            {!isFiring && (
              <circle cx="0" cy="0" r="2.5" fill="#0ea5e9" opacity="0.7" />
            )}
          </g>
        </svg>
      </div>
    </div>
  );
}
