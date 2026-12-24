import { useId } from "react";
import type { Calculation } from "./types";
import { fmt } from "../../lib/formatting";
export default function DeckLayout({
  layout,
}: {
  layout: NonNullable<Calculation["layout"]>;
}) {
  const id = useId();
  const { width, length, count, pitch, board, cuts } = layout;
  const step = (160 * pitch) / (width * 1000);
  return (
    <figure style={{ margin: "1rem 0 0" }}>
      <svg
        viewBox="0 0 360 200"
        role="img"
        aria-label={
          count +
          " rader längs " +
          fmt(length) +
          " meter med " +
          cuts.length +
          " skarvar per rad."
        }
        style={{ width: "100%", color: "var(--accent)" }}
      >
        <defs>
          <pattern
            id={id}
            width="320"
            height={step}
            patternUnits="userSpaceOnUse"
          >
            <rect
              width="320"
              height={(step * board) / pitch}
              fill="currentColor"
              opacity=".22"
            />
            <path
              d="M0 0H320"
              stroke="currentColor"
              strokeWidth={Math.min(1.6, step * 0.3)}
            />
          </pattern>
        </defs>
        <g transform="translate(30 28)">
          <rect
            width="320"
            height="160"
            fill={`url(#${id})`}
            stroke="currentColor"
          />
          {cuts.map((x) => (
            <line
              key={x}
              x1={(320 * x) / length}
              x2={(320 * x) / length}
              y2="160"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          ))}
        </g>
        <g textAnchor="middle" fill="var(--ink)" fontSize="13">
          <text x="190" y="18">
            ← {fmt(length)} m →
          </text>
          <text transform="translate(18 108) rotate(-90)">{fmt(width)} m</text>
        </g>
      </svg>
      <figcaption>
        Principskiss utan skala.{" "}
        {cuts.length
          ? "Lodräta linjer visar skarvar. Kontrollera placeringen mot reglarna."
          : "Varje rad ryms på en bräda."}
      </figcaption>
    </figure>
  );
}
