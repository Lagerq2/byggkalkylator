import { Fragment, useCallback, useId, useState } from "react";
import ProjectActions from "../projects/ProjectActions";
import { defaults, evaluate, groupCount } from "./validation";
import type { Data, Field, Spec } from "./types";
import DeckLayout from "./DeckLayout";
import { materials } from "./registry";

export default function MaterialCalculator({ slug }: { slug: string }) {
  const spec = materials[slug];
  if (!Object.hasOwn(materials, slug) || !spec)
    return <p className="error">Okänd kalkylator.</p>;
  return <Calculator key={slug} slug={slug} spec={spec} />;
}

function Calculator({ slug, spec }: { slug: string; spec: Spec }) {
  const id = useId();
  const [data, setData] = useState<Data>(() => defaults(spec));
  const valid = useCallback(
    (value: unknown): value is Data =>
      !Object.keys(evaluate(spec, value).errors).length,
    [spec],
  );
  const { rows, list, errors, layout } = evaluate(spec, data);
  const count = groupCount(spec, data);
  const group = spec.group;
  const remove = (index: number) => {
    if (!group) return;
    const next = { ...data };
    for (const { key } of group.fields) {
      for (let i = index; i < count - 1; i++)
        next[key + i] = data[key + (i + 1)];
      delete next[key + (count - 1)];
    }
    setData(next);
  };
  const fields = (items: Field[]) => (
    <div className="fields">
      {items.map(({ key, label, integer, lengths }) => (
        <label key={key}>
          {label}
          <input
            name={key}
            type="text"
            inputMode={lengths ? "text" : integer ? "numeric" : "decimal"}
            value={data[key]}
            maxLength={lengths ? 120 : 24}
            aria-invalid={Boolean(errors[key])}
            aria-describedby={errors[key] ? id + key : undefined}
            onChange={(event) =>
              setData({ ...data, [key]: event.target.value })
            }
          />
          {errors[key] && (
            <small className="error" id={id + key}>
              {errors[key]}
            </small>
          )}
        </label>
      ))}
    </div>
  );
  return (
    <div className="calculator">
      <section className="inputs">
        <h2>Indata</h2>
        {fields(spec.fields)}
        {group && (
          <>
            {Array.from({ length: count }, (_, i) => (
              <fieldset
                key={i}
                style={{
                  minWidth: 0,
                  margin: "1rem 0",
                  border: "1px solid var(--line)",
                  borderRadius: 10,
                }}
              >
                <legend>
                  {group.name === "rum" ? "Rum" : "Vägg"} {i + 1}
                </legend>
                {fields(group.fields.map((f) => ({ ...f, key: f.key + i })))}
                {count > 1 && (
                  <button
                    className="no-print"
                    type="button"
                    onClick={() => remove(i)}
                  >
                    Ta bort {group.name} {i + 1}
                  </button>
                )}
              </fieldset>
            ))}
            <button
              type="button"
              className="no-print"
              disabled={count >= 50}
              onClick={() => setData({ ...defaults(spec, count + 1), ...data })}
            >
              Lägg till {group.name}
            </button>
          </>
        )}
        <p>{spec.hint}</p>
      </section>
      <section
        id="resultat"
        className="results"
        aria-live="polite"
        aria-atomic="true"
      >
        <h2>Resultat</h2>
        {rows.length ? (
          <dl>
            {rows.map(([label, value]) => (
              <Fragment key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </Fragment>
            ))}
          </dl>
        ) : (
          <p className="error">
            {errors.form ?? "Kontrollera markerade fält."}
          </p>
        )}
        {layout && <DeckLayout layout={layout} />}
      </section>
      <ProjectActions
        slug={slug}
        data={data}
        valid={valid}
        onLoad={setData}
        onReset={() => setData(defaults(spec))}
        list={list}
      />
    </div>
  );
}
