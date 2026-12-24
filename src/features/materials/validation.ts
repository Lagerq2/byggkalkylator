import type { Data, Spec, Calculation } from "./types";
import { fmt } from "../../lib/formatting";
export function fieldsFor(spec: Spec, count: number) {
  return [
    ...spec.fields,
    ...Array.from(
      { length: count },
      (_, i) => spec.group?.fields.map((f) => ({ ...f, key: f.key + i })) ?? [],
    ).flat(),
  ];
}

export function defaults(spec: Spec, count = spec.group ? 1 : 0): Data {
  return Object.fromEntries(
    fieldsFor(spec, count).map((f) => [
      f.key,
      String(f.initial).replace(".", ","),
    ]),
  );
}

export function groupCount(spec: Spec, data: Data) {
  return spec.group
    ? (Object.keys(data).length - spec.fields.length) / spec.group.fields.length
    : 0;
}

export function evaluate(
  spec: Spec,
  input: unknown,
): Calculation & { errors: Data } {
  const errors: Data = {};
  const failed = { errors, list: "", rows: [] };
  const data = input as Data;
  const count = input && typeof input === "object" ? groupCount(spec, data) : 0;
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    (spec.group
      ? !Number.isInteger(count) || count < 1 || count > 50
      : Object.keys(input).length !== spec.fields.length)
  ) {
    errors.form = "Kontrollera projektets fält.";
    return failed;
  }
  let lengths: number[] = [];
  const values: Record<string, number> = {};
  for (const {
    key,
    min = 0.0001,
    max = 1000000,
    integer,
    lengths: multiple,
  } of fieldsFor(spec, count)) {
    const raw = data[key];
    if (multiple) {
      if (
        Object.hasOwn(data, key) &&
        typeof raw === "string" &&
        raw.length <= 120
      ) {
        const parts = raw.split(";").map((s) => s.trim());
        lengths = parts.map((s) => Number(s.replace(",", ".")));
        if (
          parts.every(
            (s, i) =>
              /^\d+([.,]\d{1,3})?$/.test(s) &&
              lengths[i] >= min &&
              lengths[i] <= max,
          )
        )
          continue;
      }
      errors[key] =
        "Ange längder mellan 0,1 och 20 m med högst tre decimaler, åtskilda med semikolon.";
      continue;
    }
    if (
      !Object.hasOwn(data, key) ||
      typeof raw !== "string" ||
      raw.length > 24 ||
      !/^\d+(?:[.,]\d{1,4})?$/.test(raw.trim())
    ) {
      errors[key] = "Ange ett tal med högst fyra decimaler.";
      continue;
    }
    const n = Number(raw.trim().replace(",", "."));
    if (n < min || n > max || (integer && !Number.isInteger(n))) {
      errors[key] =
        `Ange ett ${integer ? "heltal" : "tal"} mellan ${fmt(min)} och ${fmt(max)}.`;
    }
    values[key] = n;
  }
  if (Object.keys(errors).length) return failed;
  const groups = Array.from({ length: count }, (_, i) =>
    Object.fromEntries(
      (spec.group?.fields ?? []).map((f) => [f.key, values[f.key + i]]),
    ),
  );
  const result = spec.calculate(values, lengths, groups);
  if (typeof result === "string") {
    errors.form = result;
    return failed;
  }
  return { ...result, errors };
}
