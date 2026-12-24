# Byggkalkylatorn

**Google AdSense** är avstängt. Se [aktiveringsguiden](docs/adsense.md) för verifiering, integritet, samtycke, annonsenheter, test och separat driftsättning med CSP. Standardkonfigurationen nedan gäller annonsfri drift.

Sju svenska materialverktyg i en statisk Astro-webbplats. Ingen server, databas eller API-nyckel krävs i drift. JavaScript behövs för att ändra kalkylen. Priser är redigerbara exempel.

## Starta

Använd Node 24 och npm. Kör följande i projektroten.

```sh
npm ci
npx playwright install --with-deps chromium
npm run dev
```

Öppna adressen som Astro anger, vanligtvis http://localhost:4321. Utvecklingsserver och förhandsvisning använder normalt samma port. Stoppa den ena innan du startar den andra. Bakgrundsprocesser stoppas med `npm run dev -- stop` respektive `npm run preview -- stop`.

## Kontrollera

```sh
npm run format
npm run lint
npm run check
npm test
npm run build
npm run e2e
npm run test:ads
npm run preview
```

Playwright startar en förhandsvisning vid behov. Undvik en gammal server på 4321. CI installerar från låsfil och testar i Chromium med två skärmstorlekar. Mät lokal mobilprestanda med `npx lighthouse http://localhost:4321/ --chrome-flags=--headless`. Ange CHROME_PATH om Chrome inte hittas.

## Konfigurera och publicera

1. Byt namn via brand i src/config/site.ts och eventuell logotyp i public/logo.svg. Den fasta lagringsnyckeln bevarar äldre projekt vid namnbyte.
2. Kopiera .env.example till .env. Ersätt SITE_URL med publik HTTPS-origin. Standardvärdet med .example är en platshållare för canonical och sitemap. Ange vid behov PUBLIC_GOOGLE_VERIFICATION från Search Console. PUBLIC-värden blir offentliga.
3. Ersätt alla hakparenteser i informationssidorna i src/content/pages.ts. Granska villkor, kontakt, lagring och webbhotellets loggning. Kontrollera exemplen mot egna material. Låt annonser vara av tills avtal och samtycke är klara.
4. Kör kontrollerna och granska dist/sitemap.xml, robots.txt, 404 och delningslänkar. Bara dist ska publiceras. För Cloudflare Workers Static Assets finns wrangler.jsonc och public/_headers. Välj ett eget ledigt namn och använd efter uttryckligt godkännande ett autentiserat Cloudflare-konto och `npx wrangler deploy`. Inga Workers-funktioner eller databaser behövs. Kontrollera kostnadsgränser innan drift.
5. Kontrollera riktiga svarshuvuden och 404-status i drift, verifiera domänen och skicka in sitemap.xml. Mät på den publika adressen och på riktiga telefoner.

## Hitta i projektet

| Sökväg                            | Ansvar                                                     |
| --------------------------------- | ---------------------------------------------------------- |
| `src/pages/`                      | Astro-sidor, URL:er och statiska endpoints                 |
| `src/layouts/`, `src/components/` | Sidram, navigation och illustrationer                      |
| `src/features/cutting/`           | Kapformulär, optimering, validering och kapplan            |
| `src/features/materials/`         | Gemensamt materialformulär och sex kalkylatormoduler       |
| `src/features/projects/`          | Projektåtgärder, lokal lagring, JSON och delning           |
| `src/config/`, `src/content/`     | Varumärke, kalkylatorkatalog och sidtexter                 |
| `src/integrations/`               | AdSense och framtida affiliateleverantörer                 |
| `src/styles/`, `src/lib/`         | Delade stilar och formateringsfunktioner                   |
| `tests/e2e/`, `tests/adsense/`    | Webbläsartester för appen respektive simulerad annonsmiljö |
| `edge/`                           | Valfri Cloudflare Worker för annonsdrift                   |

Vitest-tester ligger tillsammans med respektive funktion. Node-versionen anges i .nvmrc och läses av CI. Dependabot kontrollerar npm och GitHub Actions varje vecka när funktionen är aktiverad i GitHub.

## Ny materialkalkylator

1. Lägg in ett objekt med unik slug, namn, kategori, beskrivning, metod och räkneexempel i `src/config/calculators.ts`. Behåll befintliga sluggar eftersom URL:er och sparade projekt använder dem.
2. Skapa en modul i `src/features/materials/calculators/` enligt typen `Spec`. Återanvänd fält i `fields.ts` och inköpsfunktioner i `purchase.ts`.
3. Registrera modulen under samma slug i `src/features/materials/registry.ts`. Koppla en ikon till sluggen i `src/pages/index.astro`. Typkontrollen fångar saknade kopplingar.
4. Testa pris, gränsvärden och avrundning i Vitest. Sidvägar, sitemap och det gemensamma webbläsartestet läser katalogen automatiskt.

Verktyg med helt egna formulär kan ha en separat React-komponent som kapoptimeraren. Anpassa då även urvalet i registret och kalkylatorsidan och återanvänd ProjectActions med validerare.

Läs [arkitektur](docs/architecture.md), [kapalgoritm](docs/calculations/cutting.md), [materialformler](docs/calculations/materials.md) och [bidragsguide](CONTRIBUTING.md).
