type Validator<T> = (value: unknown) => value is T;

export const maxBytes = 1024 * 1024;

export function readProject<T>(
  json: string,
  slug: string,
  valid: Validator<T>,
): T {
  if (new TextEncoder().encode(json).length > maxBytes)
    throw new Error("För stort projekt");
  const project: unknown = JSON.parse(json);
  if (
    !project ||
    typeof project !== "object" ||
    !("version" in project) ||
    project.version !== 1 ||
    !("slug" in project) ||
    project.slug !== slug ||
    !("data" in project) ||
    !valid(project.data)
  )
    throw new Error("Ogiltigt projekt");
  return project.data;
}

export function writeProject<T>(
  slug: string,
  data: T,
  valid: Validator<T>,
): string {
  const json = JSON.stringify({ version: 1, slug, data });
  // Validate exactly what a future import will see after JSON conversion.
  readProject(json, slug, valid);
  return json;
}
