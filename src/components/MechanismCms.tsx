"use client";

import Link from "next/link";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import {
  cloneMechanismGeometry,
  parseMechanismGeometry,
  type MechanismGeometry,
} from "@/lib/mechanismGeometry";

const STEEL = "#8ea0bd";
const STEEL_DIM = "#5f708a";
const ACCENT = "#4cc2ff";

type Control = {
  label: string;
  note: string;
  min: number;
  max: number;
  step: number;
  read: (geometry: MechanismGeometry) => number;
  write: (geometry: MechanismGeometry, value: number) => void;
};

type ControlGroup = {
  title: string;
  controls: Control[];
};

const CONTROL_GROUPS: ControlGroup[] = [
  {
    title: "Pitch & engagement",
    controls: [
      {
        label: "Pinion teeth",
        note: "Sets both wheel spacing and rack pitch.",
        min: 7,
        max: 24,
        step: 1,
        read: (g) => g.pinion.teeth,
        write: (g, value) => {
          g.pinion.teeth = Math.round(value);
        },
      },
      {
        label: "Pitch radius",
        note: "Rolling radius used by the no-slip scroll math.",
        min: 20,
        max: 56,
        step: 0.5,
        read: (g) => g.pinion.radius,
        write: (g, value) => {
          g.pinion.radius = value;
        },
      },
      {
        label: "Mesh offset",
        note: "Moves both wheels toward or away from the rack.",
        min: -8,
        max: 10,
        step: 0.25,
        read: (g) => g.pinion.meshOffset,
        write: (g, value) => {
          g.pinion.meshOffset = value;
        },
      },
      {
        label: "Gear phase",
        note: "Rotates the pinion teeth relative to the rack gaps.",
        min: -45,
        max: 45,
        step: 0.5,
        read: (g) => g.pinion.phaseDeg,
        write: (g, value) => {
          g.pinion.phaseDeg = value;
        },
      },
      {
        label: "Rack phase",
        note: "Slides the rack pattern without moving its bar.",
        min: -30,
        max: 30,
        step: 0.25,
        read: (g) => g.rack.phasePx,
        write: (g, value) => {
          g.rack.phasePx = value;
        },
      },
    ],
  },
  {
    title: "Tooth profile",
    controls: [
      {
        label: "Pinion tooth depth",
        note: "Distance from pitch body to tooth tip.",
        min: 3,
        max: 16,
        step: 0.25,
        read: (g) => g.pinion.toothDepth,
        write: (g, value) => {
          g.pinion.toothDepth = value;
        },
      },
      {
        label: "Pinion tip half-width",
        note: "Half-width of each wheel tooth at its tip.",
        min: 1,
        max: 8,
        step: 0.1,
        read: (g) => g.pinion.tipHalfWidth,
        write: (g, value) => {
          g.pinion.tipHalfWidth = value;
        },
      },
      {
        label: "Pinion root half-width",
        note: "Half-width where each wheel tooth joins the body.",
        min: 2,
        max: 12,
        step: 0.1,
        read: (g) => g.pinion.rootHalfWidth,
        write: (g, value) => {
          g.pinion.rootHalfWidth = value;
        },
      },
      {
        label: "Pinion root inset",
        note: "How far the tooth profile enters the wheel body.",
        min: 1,
        max: 10,
        step: 0.1,
        read: (g) => g.pinion.rootInset,
        write: (g, value) => {
          g.pinion.rootInset = value;
        },
      },
      {
        label: "Rack tooth depth",
        note: "Reach of rack teeth toward the wheels.",
        min: 3,
        max: 18,
        step: 0.25,
        read: (g) => g.rack.toothDepth,
        write: (g, value) => {
          g.rack.toothDepth = value;
        },
      },
      {
        label: "Rack tooth fill",
        note: "Fraction of each pitch occupied by a rack tooth.",
        min: 0.25,
        max: 0.86,
        step: 0.01,
        read: (g) => g.rack.toothHeightRatio,
        write: (g, value) => {
          g.rack.toothHeightRatio = value;
        },
      },
      {
        label: "Rack tip inset",
        note: "Chamfer depth at the working end of a rack tooth.",
        min: 0.5,
        max: 7,
        step: 0.1,
        read: (g) => g.rack.tipInsetY,
        write: (g, value) => {
          g.rack.tipInsetY = value;
        },
      },
      {
        label: "Rack root inset",
        note: "Chamfer depth where a rack tooth leaves the bar.",
        min: 0.5,
        max: 6,
        step: 0.1,
        read: (g) => g.rack.rootInsetY,
        write: (g, value) => {
          g.rack.rootInsetY = value;
        },
      },
      {
        label: "Rack shoulder width",
        note: "Horizontal run before the tooth reaches full depth.",
        min: 1,
        max: 8,
        step: 0.1,
        read: (g) => g.rack.shoulderX,
        write: (g, value) => {
          g.rack.shoulderX = value;
        },
      },
    ],
  },
  {
    title: "Placement",
    controls: [
      {
        label: "Rack X",
        note: "Horizontal location of the rack bar.",
        min: -30,
        max: 30,
        step: 0.5,
        read: (g) => g.rack.barX,
        write: (g, value) => {
          g.rack.barX = value;
        },
      },
      {
        label: "Rack bar width",
        note: "Structural width behind the rack teeth.",
        min: 6,
        max: 24,
        step: 0.5,
        read: (g) => g.rack.barWidth,
        write: (g, value) => {
          g.rack.barWidth = value;
        },
      },
      {
        label: "Top pinion Y",
        note: "Vertical center of the upper wheel.",
        min: 42,
        max: 305,
        step: 1,
        read: (g) => g.pinion.topY,
        write: (g, value) => {
          g.pinion.topY = value;
        },
      },
      {
        label: "Bottom pinion Y",
        note: "Vertical center of the lower wheel.",
        min: 395,
        max: 658,
        step: 1,
        read: (g) => g.pinion.bottomY,
        write: (g, value) => {
          g.pinion.bottomY = value;
        },
      },
    ],
  },
];

export function MechanismCms() {
  const rootRef = useRef<HTMLDivElement>(null);
  const [geometry, setGeometry] = useState<MechanismGeometry>(() =>
    cloneMechanismGeometry(),
  );
  const [playing, setPlaying] = useState(true);
  const [importText, setImportText] = useState("");
  const [status, setStatus] = useState("Production defaults loaded");
  const rollDeg = useMotionValue(0);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const restored: Array<{ element: HTMLElement; inert: boolean; ariaHidden: string | null }> = [];
    let branch: HTMLElement | null = rootRef.current;

    while (branch?.parentElement && branch.parentElement !== document.body) {
      for (const sibling of Array.from(branch.parentElement.children)) {
        if (sibling === branch || !(sibling instanceof HTMLElement)) continue;
        restored.push({
          element: sibling,
          inert: sibling.inert,
          ariaHidden: sibling.getAttribute("aria-hidden"),
        });
        sibling.inert = true;
        sibling.setAttribute("aria-hidden", "true");
      }
      branch = branch.parentElement;
    }

    if (branch?.parentElement === document.body) {
      for (const sibling of Array.from(document.body.children)) {
        if (sibling === branch || !(sibling instanceof HTMLElement)) continue;
        restored.push({
          element: sibling,
          inert: sibling.inert,
          ariaHidden: sibling.getAttribute("aria-hidden"),
        });
        sibling.inert = true;
        sibling.setAttribute("aria-hidden", "true");
      }
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
      for (const item of restored) {
        item.element.inert = item.inert;
        if (item.ariaHidden === null) item.element.removeAttribute("aria-hidden");
        else item.element.setAttribute("aria-hidden", item.ariaHidden);
      }
    };
  }, []);

  useAnimationFrame((_, delta) => {
    if (!playing || reduceMotion) return;
    rollDeg.set((rollDeg.get() + delta * 0.018) % 360);
  });

  const pitch = (2 * Math.PI * geometry.pinion.radius) / geometry.pinion.teeth;
  const pinionX =
    geometry.rack.barX +
    geometry.rack.barWidth +
    geometry.rack.toothDepth +
    geometry.pinion.radius +
    geometry.pinion.meshOffset;
  const tangentX = pinionX - geometry.pinion.radius;
  const exportJson = useMemo(() => JSON.stringify(geometry, null, 2), [geometry]);

  const update = (control: Control, value: number) => {
    if (!Number.isFinite(value)) return;
    setGeometry((current) => {
      const next = cloneMechanismGeometry(current);
      control.write(next, value);
      return parseMechanismGeometry(next);
    });
    setStatus("Unsaved tuning changes");
  };

  const reset = () => {
    setGeometry(cloneMechanismGeometry());
    rollDeg.set(0);
    setStatus("Production defaults restored");
  };

  const copyJson = async () => {
    try {
      await navigator.clipboard.writeText(exportJson);
      setStatus("JSON copied — send this back to apply the geometry");
    } catch {
      setStatus("Copy was blocked — select the JSON above and copy it manually");
    }
  };

  const downloadJson = () => {
    const url = URL.createObjectURL(
      new Blob([exportJson], { type: "application/json;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "scroll-mechanism-geometry.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setStatus("JSON file downloaded");
  };

  const applyImport = () => {
    try {
      const next = parseMechanismGeometry(JSON.parse(importText));
      setGeometry(next);
      setImportText("");
      setStatus("Imported JSON applied to the preview");
    } catch {
      setStatus("Import failed — paste valid JSON and try again");
    }
  };

  return (
    <div
      ref={rootRef}
      data-mechanism-cms
      className="fixed inset-0 z-[80] overflow-auto bg-bg text-fg"
    >
      <header className="sticky top-0 z-30 border-b border-line bg-[#0b0f15]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-muted transition-colors hover:text-accent"
            >
              <ArrowLeft size={14} aria-hidden="true" />
              Portfolio
            </Link>
            <span className="h-5 w-px bg-line" aria-hidden="true" />
            <div>
              <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.28em] text-accent">
                <SlidersHorizontal size={12} aria-hidden="true" />
                Engineering utility
              </p>
              <h1 className="font-display text-lg font-semibold uppercase tracking-tight">
                Rack / Pinion CMS
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaying((value) => !value)}
              className="inline-flex items-center gap-2 rounded border border-line px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted transition-colors hover:border-accent/50 hover:text-accent"
            >
              {playing ? <Pause size={13} /> : <Play size={13} />}
              {playing ? "Pause roll" : "Run roll"}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-2 rounded border border-line px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted transition-colors hover:border-accent/50 hover:text-accent"
            >
              <RotateCcw size={13} aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              onClick={copyJson}
              className="inline-flex items-center gap-2 rounded border border-accent/60 bg-accent-soft px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] text-accent transition-colors hover:bg-accent/20"
            >
              <Copy size={13} aria-hidden="true" />
              Copy JSON
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1500px] gap-6 px-5 py-6 sm:px-8 xl:grid-cols-[minmax(0,1.35fr)_minmax(360px,0.65fr)]">
        <section className="xl:sticky xl:top-[94px] xl:self-start">
          <div className="carbide overflow-hidden rounded-lg">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-accent">
                  Live no-slip simulation
                </p>
                <h2 className="font-display text-sm font-semibold uppercase tracking-tight">
                  Mesh inspection
                </h2>
              </div>
              <dl className="flex gap-5 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                <div>
                  <dt>Pitch</dt>
                  <dd className="mt-0.5 text-accent">{pitch.toFixed(2)} px</dd>
                </div>
                <div>
                  <dt>Tangent X</dt>
                  <dd className="mt-0.5 text-accent">{tangentX.toFixed(2)}</dd>
                </div>
                <div>
                  <dt>Teeth</dt>
                  <dd className="mt-0.5 text-accent">{geometry.pinion.teeth}</dd>
                </div>
              </dl>
            </div>

            <div className="panel-inset relative h-[62vh] min-h-[520px] overflow-hidden">
              <MeshPreview geometry={geometry} rollDeg={rollDeg} />
              <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between p-4 font-mono text-[8px] uppercase tracking-[0.22em] text-faint/70">
                <span>Dashed circles = pitch radius</span>
                <span>Blue line = rack tangent</span>
              </div>
            </div>

            <div className="border-t border-line px-4 py-3">
              <label className="grid gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-faint sm:grid-cols-[150px_1fr] sm:items-center">
                Manual roll angle
                <input
                  type="range"
                  min="0"
                  max="360"
                  step="0.5"
                  defaultValue="0"
                  onPointerDown={() => setPlaying(false)}
                  onInput={(event) => rollDeg.set(Number(event.currentTarget.value))}
                  className="w-full accent-accent"
                />
              </label>
            </div>
          </div>

          <p className="mt-3 max-w-2xl text-xs leading-relaxed text-faint">
            This preview intentionally isolates the rack and both pinions. The piston and
            turbopump art is omitted so tooth contact remains large enough to judge at every
            roll angle.
          </p>
        </section>

        <aside className="space-y-5">
          {CONTROL_GROUPS.map((group, groupIndex) => (
            <section key={group.title} className="carbide overflow-hidden rounded-lg">
              <header className="flex items-center gap-3 border-b border-line px-4 py-3">
                <span className="font-mono text-[9px] text-accent">
                  {String(groupIndex + 1).padStart(2, "0")}
                </span>
                <h2 className="font-mono text-[10px] uppercase tracking-[0.22em] text-muted">
                  {group.title}
                </h2>
              </header>
              <div className="divide-y divide-line/70 px-4">
                {group.controls.map((control) => {
                  const value = control.read(geometry);
                  return (
                    <div key={control.label} className="py-3.5">
                      <div className="mb-2 flex items-start justify-between gap-4">
                        <div>
                          <label className="text-xs font-medium text-fg" htmlFor={control.label}>
                            {control.label}
                          </label>
                          <p className="mt-0.5 text-[11px] leading-snug text-faint">
                            {control.note}
                          </p>
                        </div>
                        <input
                          id={control.label}
                          type="number"
                          min={control.min}
                          max={control.max}
                          step={control.step}
                          value={Number(value.toFixed(3))}
                          onChange={(event) => update(control, Number(event.currentTarget.value))}
                          className="panel-inset w-20 shrink-0 rounded px-2 py-1.5 text-right font-mono text-[10px] text-accent outline-none focus:border-accent/60"
                        />
                      </div>
                      <input
                        type="range"
                        aria-label={control.label}
                        min={control.min}
                        max={control.max}
                        step={control.step}
                        value={value}
                        onChange={(event) => update(control, Number(event.currentTarget.value))}
                        className="w-full accent-accent"
                      />
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          <section className="carbide overflow-hidden rounded-lg">
            <header className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
              <div>
                <p className="font-mono text-[9px] uppercase tracking-[0.25em] text-accent">
                  Handoff package
                </p>
                <h2 className="font-display text-sm font-semibold uppercase tracking-tight">
                  Geometry JSON
                </h2>
              </div>
              <button
                type="button"
                onClick={downloadJson}
                className="inline-flex items-center gap-2 rounded border border-line px-2.5 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-muted transition-colors hover:border-accent/50 hover:text-accent"
              >
                <Download size={12} aria-hidden="true" />
                Download
              </button>
            </header>
            <div className="space-y-4 p-4">
              <textarea
                readOnly
                aria-label="Current mechanism geometry JSON"
                value={exportJson}
                className="panel-inset h-64 w-full resize-y rounded p-3 font-mono text-[10px] leading-relaxed text-muted outline-none focus:border-accent/60"
              />
              <button
                type="button"
                onClick={copyJson}
                className="inline-flex w-full items-center justify-center gap-2 rounded border border-accent/60 bg-accent-soft px-3 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-accent transition-colors hover:bg-accent/20"
              >
                <Copy size={13} aria-hidden="true" />
                Copy JSON to send
              </button>

              <div className="border-t border-line pt-4">
                <label className="font-mono text-[9px] uppercase tracking-[0.2em] text-faint" htmlFor="geometry-import">
                  Import a saved JSON
                </label>
                <textarea
                  id="geometry-import"
                  value={importText}
                  onChange={(event) => setImportText(event.currentTarget.value)}
                  placeholder="Paste mechanism JSON here"
                  className="panel-inset mt-2 h-28 w-full resize-y rounded p-3 font-mono text-[10px] leading-relaxed text-muted outline-none placeholder:text-faint/50 focus:border-accent/60"
                />
                <button
                  type="button"
                  onClick={applyImport}
                  disabled={!importText.trim()}
                  className="mt-2 inline-flex items-center gap-2 rounded border border-line px-3 py-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted transition-colors hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Upload size={12} aria-hidden="true" />
                  Apply import
                </button>
              </div>
            </div>
          </section>

          <p role="status" className="flex items-center gap-2 px-1 font-mono text-[9px] uppercase tracking-[0.16em] text-accent">
            <Check size={12} aria-hidden="true" />
            {status}
          </p>
        </aside>
      </div>
    </div>
  );
}

function MeshPreview({
  geometry,
  rollDeg,
}: {
  geometry: MechanismGeometry;
  rollDeg: MotionValue<number>;
}) {
  const { assembly, rack, pinion } = geometry;
  const pitch = (2 * Math.PI * pinion.radius) / pinion.teeth;
  const toothHeight = pitch * rack.toothHeightRatio;
  const pinionX =
    rack.barX + rack.barWidth + rack.toothDepth + pinion.radius + pinion.meshOffset;
  const rackOffset =
    pinion.topY - Math.round(pinion.topY / pitch) * pitch - toothHeight / 2 + rack.phasePx;
  const bottomPhaseDeg = ((pinion.bottomY - pinion.topY) / pinion.radius) * (180 / Math.PI);
  const rackPhase = useTransform(rollDeg, (angle) => {
    const travel = (angle * Math.PI * pinion.radius) / 180;
    return -(((travel % pitch) + pitch) % pitch);
  });
  const topAngle = useTransform(rollDeg, (angle) => angle + pinion.phaseDeg);
  const bottomAngle = useTransform(
    rollDeg,
    (angle) => angle + pinion.phaseDeg + bottomPhaseDeg,
  );
  const rackTeeth = Array.from({ length: Math.ceil(assembly.height / pitch) + 4 });
  const viewMinX = Math.min(-34, rack.barX - 28);
  const viewWidth = Math.max(assembly.width + 34, pinionX + pinion.radius + pinion.toothDepth + 34) - viewMinX;

  return (
    <svg
      viewBox={`${viewMinX} 0 ${viewWidth} ${assembly.height}`}
      className="h-full w-full"
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label="Animated rack and pinion mesh preview"
    >
      <defs>
        <linearGradient id="cms-rack" x1="0" x2="1">
          <stop offset="0" stopColor="#05080d" />
          <stop offset="0.48" stopColor="#192235" />
          <stop offset="1" stopColor="#080d14" />
        </linearGradient>
        <pattern id="cms-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#4cc2ff" strokeWidth="0.35" opacity="0.09" />
        </pattern>
      </defs>

      <rect x={viewMinX} width={viewWidth} height={assembly.height} fill="url(#cms-grid)" />
      <line
        x1={pinionX - pinion.radius}
        x2={pinionX - pinion.radius}
        y1="0"
        y2={assembly.height}
        stroke={ACCENT}
        strokeWidth="0.7"
        strokeDasharray="4 5"
        opacity="0.55"
      />

      <rect
        x={rack.barX}
        y="0"
        width={rack.barWidth}
        height={assembly.height}
        rx="2"
        fill="url(#cms-rack)"
        stroke="#2f3d52"
        strokeWidth="0.8"
      />
      <motion.g style={{ y: rackPhase }}>
        {rackTeeth.map((_, index) => {
          const y = rackOffset + index * pitch - pitch;
          const width = rack.toothDepth + 2;
          const x = rack.barX + rack.barWidth - 1;
          return (
            <path
              key={index}
              d={`M ${x} ${y + rack.rootInsetY} L ${x + rack.shoulderX} ${y + 0.4} L ${
                x + width
              } ${y + rack.tipInsetY} L ${x + width} ${
                y + toothHeight - rack.tipInsetY
              } L ${x + rack.shoulderX} ${y + toothHeight - 0.4} L ${x} ${
                y + toothHeight - rack.rootInsetY
              } Z`}
              fill={STEEL_DIM}
              stroke="#192333"
              strokeWidth="0.7"
              vectorEffect="non-scaling-stroke"
            />
          );
        })}
      </motion.g>

      <PreviewGear
        cx={pinionX}
        cy={pinion.topY}
        geometry={geometry}
        angle={topAngle}
      />
      <PreviewGear
        cx={pinionX}
        cy={pinion.bottomY}
        geometry={geometry}
        angle={bottomAngle}
      />
    </svg>
  );
}

function PreviewGear({
  cx,
  cy,
  geometry,
  angle,
}: {
  cx: number;
  cy: number;
  geometry: MechanismGeometry;
  angle: MotionValue<number>;
}) {
  const { pinion } = geometry;
  const outer = pinion.radius + pinion.toothDepth;
  const root = pinion.radius - pinion.rootInset;
  const teeth = Array.from({ length: pinion.teeth });

  return (
    <g transform={`translate(${cx} ${cy})`}>
      <circle
        r={pinion.radius}
        fill="none"
        stroke={ACCENT}
        strokeWidth="0.65"
        strokeDasharray="3 3"
        opacity="0.55"
      />
      <motion.g style={{ rotate: angle, transformBox: "fill-box", transformOrigin: "center" }}>
        {teeth.map((_, index) => (
          <g key={index} transform={`rotate(${(index * 360) / pinion.teeth})`}>
            <path
              d={`M ${-pinion.rootHalfWidth} ${-root} L ${-pinion.tipHalfWidth} ${
                -(outer - 1.8)
              } Q 0 ${-(outer + 0.8)} ${pinion.tipHalfWidth} ${-(outer - 1.8)} L ${
                pinion.rootHalfWidth
              } ${-root} Z`}
              fill={STEEL_DIM}
              stroke="#192333"
              strokeWidth="0.75"
            />
          </g>
        ))}
        <circle r={pinion.radius - 1.2} fill="#121a27" stroke="#71829c" strokeWidth="1.5" />
        <circle r={pinion.radius - 7} fill="#0b111a" stroke="#2c3a50" strokeWidth="1" />
        {[0, 60, 120].map((rotation) => (
          <rect
            key={rotation}
            x="-2"
            y={-(pinion.radius - 8)}
            width="4"
            height={(pinion.radius - 8) * 2}
            rx="1.5"
            fill="#223047"
            transform={`rotate(${rotation})`}
          />
        ))}
        <circle r="7" fill="#1b2433" stroke={STEEL} strokeWidth="1.1" />
        <circle r="2" fill={STEEL} />
      </motion.g>
    </g>
  );
}
