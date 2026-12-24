export type Placement = "calculator" | "guide";
type Settings = Partial<
  Record<
    | "PUBLIC_AD_CLIENT"
    | "PUBLIC_AD_MODE"
    | "PUBLIC_AD_APPROVED"
    | "PUBLIC_AD_CMP_PUBLISHED"
    | "PUBLIC_AD_SLOT_CALCULATOR"
    | "PUBLIC_AD_SLOT_GUIDE",
    string
  >
>;

export function configure(
  env: Settings,
  site: URL | undefined,
  production: boolean,
) {
  const client = env.PUBLIC_AD_CLIENT?.trim() || "";
  const mode = env.PUBLIC_AD_MODE || "off";
  const slots = {
    calculator: env.PUBLIC_AD_SLOT_CALCULATOR?.trim(),
    guide: env.PUBLIC_AD_SLOT_GUIDE?.trim(),
  };
  const origin = site?.origin;
  const eligible =
    production &&
    !!site &&
    site.protocol === "https:" &&
    site.port === "" &&
    site.hostname.includes(".") &&
    !/(^|\.)(localhost|local|example|internal|test|invalid|pages\.dev|workers\.dev|\d+)$/.test(
      site.hostname,
    );
  const verified = eligible && /^ca-pub-(?!0{16})\d{16}$/.test(client);
  const active =
    verified &&
    env.PUBLIC_AD_APPROVED === "true" &&
    env.PUBLIC_AD_CMP_PUBLISHED === "true";
  if (production && client && !/^ca-pub-(?!0{16})\d{16}$/.test(client))
    throw Error("Ogiltigt PUBLIC_AD_CLIENT");
  if (production && mode !== "off") {
    if (!active || !["manual", "auto", "hybrid"].includes(mode))
      throw Error(
        "AdSense kräver rätt läge, HTTPS-domän, publicerad CMP, godkännande och utgivar-ID",
      );
    if (
      mode !== "auto" &&
      !slots.calculator &&
      !(mode === "manual" && slots.guide)
    )
      throw Error("Ange en manuell annonsenhet");
    for (const id of Object.values(slots))
      if (id && !/^(?!0{10})\d{10}$/.test(id))
        throw Error("Ogiltigt annons-ID");
  }
  const enabled = active && ["manual", "auto", "hybrid"].includes(mode);
  function placement(key?: Placement) {
    if (!enabled || !key) return;
    const automatic = key === "guide" && mode !== "manual";
    const slot =
      mode === "manual" || (mode === "hybrid" && key === "calculator")
        ? slots[key]
        : undefined;
    if (automatic || slot) return { origin: origin!, client, slot };
  }
  return {
    enabled,
    placement,
    publisher: verified ? client : undefined,
    txt: verified
      ? "google.com, " + client.slice(3) + ", DIRECT, f08c47fec0942fa0\n"
      : "# Ingen auktoriserad säljare konfigurerad.\n",
  };
}
export function adConfig(site?: URL) {
  return configure(
    {
      PUBLIC_AD_CLIENT: import.meta.env.PUBLIC_AD_CLIENT,
      PUBLIC_AD_MODE: import.meta.env.PUBLIC_AD_MODE,
      PUBLIC_AD_APPROVED: import.meta.env.PUBLIC_AD_APPROVED,
      PUBLIC_AD_CMP_PUBLISHED: import.meta.env.PUBLIC_AD_CMP_PUBLISHED,
      PUBLIC_AD_SLOT_CALCULATOR: import.meta.env.PUBLIC_AD_SLOT_CALCULATOR,
      PUBLIC_AD_SLOT_GUIDE: import.meta.env.PUBLIC_AD_SLOT_GUIDE,
    },
    site,
    import.meta.env.PROD,
  );
}
