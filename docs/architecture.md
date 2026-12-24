# Arkitektur

Astro genererar HTML vid byggtid. src/layouts/BaseLayout.astro äger metadata, navigation och tema. Startsidan använder ett litet DOM-skript och en inbäddad SVG. Teckensnitt och ikoner levereras lokalt. Varje kalkylatorsida hydratiserar sin React-komponent direkt. Resultat beräknas på klienten och kan skrivas ut med webbläsarens PDF-destination.

## Dataflöde

Formulär behåller text under inmatning. features/materials/validation.ts validerar mot fältspecifikationer. Modulerna i features/materials/calculators/ bearbetar tal i formulärets enheter och formaterar svenska resultat. Hela paket avrundas uppåt med tolerans för flyttalsfel. Kapverktygets features/cutting/optimizer.ts använder i stället heltal i tiondels millimeter och ören för jämförelser. Se [kapning](calculations/cutting.md) och [material](calculations/materials.md).

ProjectActions tar indata, typvakt, callbacks och färdig inköpslista. features/projects/serialization.ts kapslar versionerat JSON-format med version, slug och data. Bara indata sparas. Ett projekt på högst 1 MiB valideras även vid import och räknas om med aktuell algoritm. Lokala namn hör till webbläsarens origin. En delningslänk kan läsas av mottagare och finnas i historik. Använd JSON för stora projekt. Inga projekt skickas till ett API.

## Utbyggnad

- För molnlagring, lägg anropen i features/projects/storage.ts bakom ett asynkront projektgränssnitt. Behåll lokal adapter. En ny adapter kan använda Quarkus REST med autentisering, behörighetskontroll per projekt, versionskonflikter och servervalidering. PostgreSQL kan lagra ägare, revision och versionsmärkt nyttolast. Migrera bara lokala projekt efter användarens val.
- src/integrations/affiliate/providers.ts beskriver behov, förpackning, pris i ören och leverantör. Översätt beräknat behov till Need före formatering. Filtrera på specifikation och enhet, avrunda förpackningar och jämför totalpris med tidsstämpel från godkänd feed. Kontrollera tillåtna domäner. AffiliateLink.astro märker reklamlänkar. Inga leverantörer är anslutna.
- [AdSense](adsense.md) konfigureras i src/integrations/adsense/config.ts vid bygget. AdSenseScript.astro laddar Google-taggen endast på valda sidor i godkänd drift. AdSlot.astro ligger utanför React så att omräkningar inte laddar om annonser. Den valfria edge/ads-worker.ts sätter en unik nonce per HTML-svar för strikt CSP. Behåll statisk HTML som enda indatakälla till omskrivningen.
- Vid fler språk flyttas texter och enhetsformat till lokala kataloger med stabila projektfält. För avancerad skivlayout passar en separat geometrimodul i en Web Worker. Eventuella premiumrättigheter behöver kontrolleras på serversidan.
- npm overrides för svgo håller css-select och css-what uppdaterade. Ompröva efter Astro-uppdatering och kör ren installation, audit och bygge.
