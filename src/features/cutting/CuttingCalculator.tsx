import { useMemo, useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { initialCut } from "./defaults";
import { isCutData, maxRows } from "./validation";
import { optimize } from "./optimizer";
import type { CutData, Piece, Stock } from "./types";
import ProjectActions from "../projects/ProjectActions";
import CuttingPlan from "./CuttingPlan";
import "./cutting.css";
function field(
  label: string,
  value: string,
  change: (v: string) => void,
  integer = false,
  placeholder = "",
) {
  return (
    <label>
      {label}
      <input
        type="text"
        inputMode={integer ? "numeric" : "decimal"}
        maxLength={16}
        placeholder={placeholder}
        value={value}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  );
}

export default function CuttingCalculator() {
  const [data, setData] = useState(initialCut);
  const result = useMemo(() => optimize(data), [data]);
  function update(patch: Partial<CutData>) {
    setData({ ...data, ...patch });
  }
  function editor<T extends Stock | Piece>(
    title: string,
    name: string,
    rows: T[],
    blank: T,
    save: (rows: T[]) => void,
    hint?: string,
  ) {
    return (
      <div className="cut-group">
        <h3>{title}</h3>
        {hint && <p>{hint}</p>}
        {rows.map((row, i) => {
          const patch = (values: Partial<Stock>) =>
            save(
              rows.map((item, j) => (i === j ? { ...item, ...values } : item)),
            );
          const stock = "price" in row;
          return (
            <div
              role="group"
              aria-label={name + " " + (i + 1)}
              className="cut-row"
              key={i}
            >
              <div className="fields">
                {field("Längd (mm)", row.length, (length) => patch({ length }))}
                {field(
                  stock ? "Lager (st)" : "Antal (st)",
                  row.count,
                  (count) => patch({ count }),
                  true,
                  stock ? "Obegränsat" : "",
                )}
                {stock && (
                  <>
                    {field(
                      "Pris (kr)",
                      row.price,
                      (price) => patch({ price }),
                      false,
                      "Valfritt",
                    )}
                    <label>
                      Prisenhet
                      <select
                        value={row.unit}
                        onChange={(e) =>
                          patch({
                            unit:
                              e.target.value === "meter" ? "meter" : "board",
                          })
                        }
                      >
                        <option value="board">Per bräda</option>
                        <option value="meter">Per löpmeter</option>
                      </select>
                    </label>
                  </>
                )}
              </div>
              <button
                type="button"
                className="no-print"
                aria-label={"Ta bort " + name + " " + (i + 1)}
                onClick={() => save(rows.filter((_, j) => i !== j))}
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            </div>
          );
        })}
        <button
          className="no-print"
          type="button"
          disabled={rows.length >= maxRows}
          onClick={() => save([...rows, blank])}
        >
          <Plus size={16} aria-hidden="true" /> Lägg till {name}
        </button>
      </div>
    );
  }
  return (
    <div className="calculator">
      <section className="inputs">
        <h2>Kapunderlag</h2>
        <p>
          Räkna på en dimension i taget. Ange längder i mm med högst en decimal.
        </p>
        <div className="fields">
          <label>
            Prioritera
            <select
              value={data.goal}
              onChange={(e) =>
                update({ goal: e.target.value as CutData["goal"] })
              }
            >
              <option value="waste">Minst spill</option>
              <option value="cost">Lägst kostnad</option>
              <option value="boards">Minst antal nya brädor</option>
            </select>
          </label>
          {field("Sågspår (mm)", data.kerf, (kerf) => update({ kerf }))}
          {field("Spara från (mm)", data.minRest, (minRest) =>
            update({ minRest }),
          )}
        </div>
        {editor(
          "Önskade kapbitar",
          "kapbit",
          data.pieces,
          { length: "", count: "1" },
          (pieces) => update({ pieces }),
        )}
        {editor(
          "Inköpslängder",
          "inköpslängd",
          data.stock,
          { length: "", count: "", price: "", unit: "board" },
          (stock) => update({ stock }),
          "Tomt lagerfält betyder obegränsat antal. Ange alla priser för att jämföra kostnader.",
        )}
        {editor(
          "Befintliga rester",
          "restbit",
          data.remnants,
          { length: "", count: "1" },
          (remnants) => update({ remnants }),
          "Rester kostar inget och finns i angivet antal.",
        )}
      </section>
      <CuttingPlan result={result} />
      <ProjectActions
        slug="kapoptimering"
        data={data}
        valid={isCutData}
        onLoad={setData}
        onReset={() => setData(initialCut)}
        list={typeof result === "string" ? "" : result.list}
      />
    </div>
  );
}
