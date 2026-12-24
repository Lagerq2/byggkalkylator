import { execFileSync } from "node:child_process";
execFileSync(
  process.execPath,
  ["node_modules/astro/bin/astro.mjs", "build", "--outDir", ".ads-build"],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      SITE_URL: "https://ads.example.org",
      PUBLIC_AD_CLIENT: "ca-pub-1234567890123456",
      PUBLIC_AD_MODE: "hybrid",
      PUBLIC_AD_APPROVED: "true",
      PUBLIC_AD_CMP_PUBLISHED: "true",
      PUBLIC_AD_SLOT_CALCULATOR: "1234567890",
      PUBLIC_AD_SLOT_GUIDE: "",
    },
  },
);
