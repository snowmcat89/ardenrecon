import React, { useState } from "react";
import { WORLD_PATH, WORLD_W, WORLD_H } from "./worldPath";

// lat/lon -> x/y on the flat map
const project = (lat, lon) => [
  ((lon + 180) / 360) * WORLD_W,
  ((90 - lat) / 180) * WORLD_H
];

export default function WorldMap({ points = [] }) {
  const [hover, setHover] = useState(null);

  return (
    <div className="map-wrap">
      <svg
        viewBox={`0 0 ${WORLD_W} ${WORLD_H}`}
        className="map-svg"
        role="img"
        aria-label="World map showing locations of investigated assets"
      >
        <path d={WORLD_PATH} className="map-land" />

        {points.map((p) => {
          const [x, y] = project(p.lat, p.lon);
          const color = p.risk === "high" ? "#ff4d4f" : "#2f80ff";
          const r = 4 + Math.min(5, Math.sqrt(p.count || 1));
          return (
            <g
              key={p.name}
              transform={`translate(${x} ${y})`}
              onPointerEnter={() => setHover(p)}
              onPointerLeave={() => setHover(null)}
              style={{ cursor: "pointer" }}
            >
              <circle r={r} fill={color} opacity="0.3" className="map-pulse" />
              <circle r="3.5" fill={color} stroke="#fff" strokeWidth="1.2" />
            </g>
          );
        })}
      </svg>

      <div className="map-readout">
        {hover ? (
          <>
            <strong>{hover.name}</strong>
            <span>
              {hover.count} {hover.count === 1 ? "asset" : "assets"}
            </span>
          </>
        ) : (
          <span>Hover a point for details.</span>
        )}
      </div>
    </div>
  );
}