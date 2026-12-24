import { Fragment } from "react";
import type { optimize } from "./optimizer";
import { mm, kr } from "./formatting";
export default function CuttingPlan({
  result,
}: {
  result: ReturnType<typeof optimize>;
}) {
  return (
    <section id="resultat" className="results">
      <h2>Kapplan</h2>
      {typeof result === "string" ? (
        <p className="error" role="alert">
          {result}
        </p>
      ) : (
        <>
          <p aria-live="polite">
            {result.exact
              ? "Optimal plan för vald prioritet och angivna villkor."
              : "Heuristiskt förslag. En bättre plan kan finnas."}
          </p>
          <dl>
            <dt>Nya brädor</dt>
            <dd>{result.purchased} st</dd>
            <dt>Befintliga rester i bruk</dt>
            <dd>{result.boards.length - result.purchased} st</dd>
            <dt>Inköpskostnad</dt>
            <dd>{result.cost === null ? "Pris saknas" : kr(result.cost)}</dd>
            <dt>Kapbitar / råmaterial</dt>
            <dd>
              {mm(result.used)} / {mm(result.total)} mm
            </dd>
            <dt>Utnyttjande</dt>
            <dd>{result.utilization.toFixed(1).replace(".", ",")} %</dd>
            <dt>Spill inkl. rester</dt>
            <dd>{mm(result.waste)} mm</dd>
            <dt>Varav sågspår ({result.cuts} snitt)</dt>
            <dd>{mm(result.cuts * result.kerf)} mm</dd>
            <dt>Varav sparbart</dt>
            <dd>{mm(result.usable)} mm</dd>
            <dt>Spill efter sparande</dt>
            <dd>{mm(result.waste - result.usable)} mm</dd>
          </dl>
          <h3>Inköpslista</h3>
          <p className="cut-list">{result.list}</p>
          <h3>Kaplista per bräda</h3>
          <p>
            Alla mått i mm. Sågspår {mm(result.kerf)} mm per snitt. Spara rester
            från {mm(result.minRest)} mm.
          </p>
          {result.boards.map(({ material, parts, rest, cuts }, i) => (
            <div className="cut-board" key={i}>
              <strong>
                {i + 1}. {material.reused ? "Befintlig rest" : "Ny bräda"} ·{" "}
                {mm(material.length)} mm
              </strong>
              <div className="cut-bar" aria-hidden="true">
                {parts.map((p, j) => (
                  <Fragment key={j}>
                    <span style={{ flex: p }}>
                      {p / material.length > 0.17 ? mm(p) : ""}
                    </span>
                    {j < cuts && result.kerf > 0 && (
                      <i style={{ flex: result.kerf }} />
                    )}
                  </Fragment>
                ))}
                {rest > 0 && <b style={{ flex: rest }} />}
              </div>
              <div>{parts.map(mm).join(" + ")} mm</div>
              <small>
                {cuts} snitt · Rest {mm(rest)} mm{" "}
                {rest > 0 && rest >= result.minRest && "· Spara"}
                {!material.reused &&
                  result.cost !== null &&
                  " · " + kr(material.price)}
              </small>
            </div>
          ))}
        </>
      )}
    </section>
  );
}
