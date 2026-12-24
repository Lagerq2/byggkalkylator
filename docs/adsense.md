# Aktivera Google AdSense

Standardläget är avstängt. Använd först verifieringsläget. Inga annonser behövs för att begära granskning. Alla värden läses när Astro bygger sidorna. Ändringar kräver ett nytt bygge och en ny driftsättning. Projektet hämtar inte godkännandestatus från Google. De två flaggorna är ägarens manuella bekräftelse.

## 1. Verifiera webbplatsen utan annonsvisning

1. Slutför kontaktuppgifter, villkor och integritetspolicy i src/content/pages.ts samt src/integrations/adsense/Privacy.astro. Dokumentera den faktiska behandlingen, personuppgiftsansvarig, leverantörer, lagringstider, rättslig grund, rättigheter och eventuella överföringar. Kontrollera innehållet mot [Googles informationskrav](https://support.google.com/adsense/answer/1348695?hl=sv) och gör en juridisk granskning. Publicera en fungerande HTTPS-webbplats på egen domän med läsbara sidor utan inloggning.
2. Logga in i [AdSense](https://www.google.com/adsense/), slutför kontots uppgifter och öppna **Webbplatser → Ny webbplats**. Ange domänen och spara. Välj **Metatagg** som verifieringsmetod. Hämta hela värdet i content för google-adsense-account. Det ska vara ca-pub- följt av 16 siffror. [Hitta utgivar-ID](https://support.google.com/adsense/answer/105516?hl=sv).
3. Kopiera .env.example till .env eller sätt samma variabler i byggmiljön. Ange SITE_URL som exakt HTTPS-origin med rätt www-variant och PUBLIC_AD_CLIENT som värdet ovan. Lämna PUBLIC_AD_MODE=off, PUBLIC_AD_APPROVED=false och PUBLIC_AD_CMP_PUBLISHED=false. Lägg aldrig lösenord eller API-nycklar i PUBLIC-värden.
4. Kör `npm run build` och publicera dist enligt README efter godkännande. Kontrollera metataggen i sidkällan och öppna /ads.txt på rotdomänen. Den ska ge HTTP 200 som text med raden från AdSense. För ett eget direktkonto skriver src/pages/ads.txt.ts automatiskt `google.com, pub-<16 siffror>, DIRECT, f08c47fec0942fa0`. Kontrollera mot den riktiga raden i kontot. Vid annan säljrelation behöver generatorn anpassas. Utan ID visas enbart en kommentar. [Googles ads.txt-guide](https://support.google.com/adsense/answer/12171612?hl=sv).
5. Markera att verifieringen är genomförd i AdSense, klicka på **Verifiera** och **Begär granskning**. Följ statusen under Webbplatser. Vänta på **Klar (Ready)** och kontrollera att ads.txt är auktoriserad. Åtgärda eventuella fel i policycentret. [Googles verifieringssteg](https://support.google.com/adsense/answer/12169212?hl=sv).

## 2. Publicera Googles europeiska samtyckesmeddelande

1. Öppna **Integritet och meddelanden → Europeiska förordningar (European regulations)**. Välj **Skapa**, alternativt **Hantera → Skapa meddelande**.
2. Välj webbplats, bekräfta domänen, ange webbplatsnamn och den publika adressen till /integritet/. Välj svenska som standardspråk. Kontrollera att meddelandet omfattar EES, Storbritannien och Schweiz.
3. Aktivera **Godkänn inte** i första vyn för hela målområdet, tillsammans med knapparna för samtycke och hantering av alternativ. Granska partnerlista, ändamål, texter och länkar i inställningarna. Dokumentera faktiska mottagare i integritetspolicyn.
4. Förhandsgranska mobil och desktop, namnge meddelandet och klicka på **Publicera**. Kontrollera statusen för just denna webbplats. Ett utkast räcker inte. Använd endast en CMP. Behåll Googles automatiska länk för att återkalla valet och kontrollera att den visas och fungerar vid lansering.

Se [Googles CMP-krav](https://support.google.com/adsense/answer/13554116?hl=sv), [skapa meddelande](https://support.google.com/adsense/answer/10960768?hl=sv) och [återkalla samtycke](https://support.google.com/adsense/answer/10959060?hl=sv).

## 3. Välj annonsläge och konfigurera kontot

| PUBLIC_AD_MODE | Kalkylatorer        | /metoder/           | Inställning i AdSense                            |
| -------------- | ------------------- | ------------------- | ------------------------------------------------ |
| off            | Ingen               | Ingen               | Av                                               |
| manual         | Manuell om ID finns | Manuell om ID finns | Auto Ads av                                      |
| auto           | Ingen tagg          | Auto Ads            | Auto Ads på                                      |
| hybrid         | Manuell             | Auto Ads            | Auto Ads på med undantag för hela /kalkylatorer/ |

**Börja med manual.** Välj **Annonser → Efter annonsenhet → Displayannonser**. Skapa en responsiv enhet för slutet av kalkylatorsidorna. Välj **Spara och hämta kod**. Kopiera de tio siffrorna i data-ad-slot till PUBLIC_AD_SLOT_CALCULATOR. Upprepa för guiden med PUBLIC_AD_SLOT_GUIDE om du vill. Kontrollera data-ad-client mot PUBLIC_AD_CLIENT. Klistra inte in fler skript. Minst en enhet krävs i manuellt läge. I hybrid krävs kalkylatorns enhet. [Skapa en displayannons](https://support.google.com/adsense/answer/9274025?hl=sv).

**Auto Ads styrs även från Google.** Gå till **Annonser → Efter webbplats → Redigera** vid domänen. Innan Auto Ads slås på ska du under **Sidundantag → Lägg till undantag** ange domänens /kalkylatorer/ och välja hela avsnittet inklusive undersidor. Låt undantaget ligga kvar även i manuellt läge. Avaktivera överlagringar, ankare, helskärmsannonser, annonsavsikter och automatisk optimering av befintliga enheter. Behåll bara annonser i sidinnehåll. Under **Undantagna områden** undantar du navigation, sidfot och områden nära interaktiva länkar. Förhandsgranska /metoder/ på båda skärmstorlekarna. Välj **Tillämpa på webbplatsen**. Om placeringarna inte går att hålla säkra, använd manual. Lokal kod kan inte stänga av en Auto Ads-inställning i kontot när Google-taggen körs.

Se [sidundantag](https://support.google.com/adsense/answer/9262311?hl=sv), [undantagna områden](https://support.google.com/adsense/answer/12626543?hl=sv) och [placeringspolicy](https://support.google.com/adsense/answer/1346295?hl=sv).

## 4. Aktivera och kontrollera

1. Först efter godkännande och publicerad CMP, sätt PUBLIC_AD_APPROVED=true, PUBLIC_AD_CMP_PUBLISHED=true och valt PUBLIC_AD_MODE i produktionsbygget. Behåll off i utveckling och CI. Kontrollera att SITE_URL är den slutliga adressen efter eventuella omdirigeringar.
2. Kör `npm run lint`, `npm run check`, `npm test`, `npm run build`, `npm run e2e` och `npm run test:ads`. Den sista sviten bygger en separat .ads-build med syntetiska ID:n och avlyssnar alla nätverksanrop i Chromium. Publicera aldrig den mappen.
3. Använd wrangler.ads.jsonc med rätt Worker-namn och domän. Efter separat godkännande för publicering kör du `npx wrangler deploy --config wrangler.ads.jsonc`. Kontrollera Workers-kvoter och kostnad först. För HTML med annonskod genererar edge/ads-worker.ts en ny slumpmässig nonce per svar och ersätter den lokala säkerhetspolicyn med strikt CSP. Behåll endast betrodda statiska Astro-filer som källa, stäng av HTML-omskrivning och delad HTML-cache för dessa svar. Kontrollera att inga dubbla CSP-huvuden blockerar skriptet. Normal statisk drift saknar nonce och annonser förblir spärrade. [Googles CSP-guide](https://support.google.com/adsense/answer/16283098?hl=en) och [Cloudflare Workers-routning](https://developers.cloudflare.com/workers/static-assets/routing/worker-script/).
4. Kontrollera i en ny webbläsarprofil från Sverige att meddelandet visas, att nekande håller förfrågningar pausade och att det går att ändra valet via Googles länk. Testa inga egna annonsklick. Kontrollera sidkällan, CSP, nätverk, konsol, utskrift, mobilvy och kalkylator efter varje ändring. Granska mobil CLS och laddtid med verklig trafik och följ policycentret. Kontrollera placeringar på nytt när layouten ändras.
5. Vid problem, sätt PUBLIC_AD_MODE=off, bygg om, publicera igen och rensa eventuell HTML-cache. Stäng också av Auto Ads i kontot. Verifiering och ads.txt ligger kvar så länge utgivar-ID finns.

## Tekniska begränsningar

Google-taggen hämtas asynkront i godkänd drift för att starta Googles egen CMP. Det är en Google-kontakt även före samtycke. [Pausfunktionen](https://support.google.com/adsense/answer/7670312?hl=en) sätts innan taggen läggs till. Befintliga cookies kan läsas. Om ingen Google-kontakt får ske före samtycke, håll läget avstängt och välj en separat förladdad certifierad CMP.

Vi lyssnar på IAB TCF med addEventListener. Vid tillämplig GDPR krävs avslutat val, TC-sträng, lagringssamtycke för ändamål 1 och Google Advertising Products (755). Google tolkar själv övriga signaler enligt [TCF-integrationen](https://support.google.com/adsense/answer/9804260?hl=en). Ett uttryckligt besked att GDPR inte gäller släpper pausen. Utan tillgänglig CMP eller säkert besked förblir den aktiv även utanför Europa. Vid återkallelse pausas fortsatta förfrågningar. Det tar inte tillbaka redan överförda uppgifter.

Manuella enheter använder [Googles storlekar med mediefrågor](https://support.google.com/adsense/answer/9183363?hl=sv). Utrymmet reserveras från början och kan vara tomt vid nekande eller annonsblockering. Annonsen begärs en gång när ytan närmar sig skärmen. Auto Ads styr sin egen layout. Ingen garanti om noll layoutförskjutning kan ges för tredjepartsinnehåll.
