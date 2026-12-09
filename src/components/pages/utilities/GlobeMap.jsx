import React, { useEffect, useMemo, useRef, useState } from "react";
import { geoOrthographic, geoPath, geoGraticule10, geoDistance } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";
 
const SIZE = 440;
const R = SIZE / 2 - 8;
 
export default function GlobeMap({ points = [] }) {
  const [rot, setRot] = useState([-10, -22]); // [lambda, phi]
  const [hover, setHover] = useState(null);
  const paused = useRef(false);
  const drag = useRef(null);
 
  const land = useMemo(() => feature(world, world.objects.countries), []);
  const graticule = useMemo(() => geoGraticule10(), []);
 
  // Slow auto-rotation (off for reduced-motion users)
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf;
    let last = performance.now();
    const tick = (t) => {
      if (!paused.current) {
        const dt = t - last;
        setRot(([l, p]) => [l + dt * 0.006, p]);
      }
      last = t;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
 
  const projection = geoOrthographic()
    .scale(R)
    .translate([SIZE / 2, SIZE / 2])
    .rotate([rot[0], rot[1]])
    .clipAngle(90);
  const path = geoPath(projection);
  const center = [-rot[0], -rot[1]];
 
  const visible = points
    .filter((p) => geoDistance([p.lon, p.lat], center) < Math.PI / 2 - 0.02)
    .map((p) => ({ ...p, xy: projection([p.lon, p.lat]) }));
 
  const onDown = (e) => {
    paused.current = true;
    drag.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    setRot(([l, p]) => [l + dx * 0.4, Math.max(-70, Math.min(70, p - dy * 0.4))]);
  };
  const onUp = () => {
    drag.current = null;
    paused.current = false;
  };
 
  return (
    <div className="globe-wrap">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="globe-svg"
        role="img"
        aria-label="Globe showing locations of investigated assets"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
      >
        <defs>
          <radialGradient id="globe-ocean" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#0d1830" />
            <stop offset="100%" stopColor="#03050a" />
          </radialGradient>
        </defs>
 
        <circle cx={SIZE / 2} cy={SIZE / 2} r={R} fill="url(#globe-ocean)" stroke="#1b2a4a" />
        <path d={path(graticule)} fill="none" stroke="rgba(8,96,247,0.14)" strokeWidth="0.6" />
        {land.features.map((f, i) => (
          <path key={i} d={path(f)} fill="#16203a" stroke="#2a3d6b" strokeWidth="0.5" />
        ))}
 
        {visible.map((p) => {
          const r = 4 + Math.min(6, Math.sqrt(p.count || 1));
          const color = p.risk === "high" ? "#ff4d4f" : "#2f80ff";
          return (
            <g
              key={p.name}
              transform={`translate(${p.xy[0]} ${p.xy[1]})`}
              onPointerEnter={() => setHover(p)}
              onPointerLeave={() => setHover(null)}
              style={{ cursor: "pointer" }}
            >
              <circle r={r} fill={color} opacity="0.25" className="globe-pulse" />
              <circle r={3.2} fill={color} stroke="#fff" strokeWidth="1" />
            </g>
          );
        })}
      </svg>
 
      <div className="globe-readout">
        {hover ? (
          <>
            <strong>{hover.name}</strong>
            <span>
              {hover.count} {hover.count === 1 ? "asset" : "assets"}
            </span>
          </>
        ) : (
          <span>Drag to rotate. Hover a point for details.</span>
        )}
      </div>
    </div>
  );
}
 