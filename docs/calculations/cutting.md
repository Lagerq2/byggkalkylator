# Kapoptimering

React-komponenten i `src/features/cutting/CuttingCalculator.tsx` exporterar `CuttingCalculator` som standard utan props. Den använder gemensamma `ProjectActions` med sluggen `kapoptimering`. Vid fel är inköpslistan tom. Projektdata innehåller inmatningsvärden och vald prioritet. Planen räknas om vid ändring och import.

## Så använder du planen

1. Gör en beräkning per virkesdimension och kvalitet. Ange färdig längd och antal för varje kapbit.
2. Ange sågspårets bredd och minsta längd som är värd att spara. Mät i millimeter. Komma och punkt fungerar som decimaltecken.
3. Lägg in inköpslängder. Tomt lagerfält betyder obegränsat antal. Ta bort slutsålda längder. Varje rad har eget lager, även vid samma längd.
4. Ange valfritt pris per hel bräda eller löpmeter. Löpmeterpriset gäller hela inköpslängden och avrundas till ören per bräda. Kostnadsprioritet kräver pris på alla inköpsrader. Annars visas kostnaden om alla använda brädor har pris.
5. Lägg till befintliga rester med antal. De kostar noll och räknas bara in i materialåtgången om de används.
6. Välj prioritet. Kontrollera kaplistan före sågning. Varje rad visar en bräda med färdiga bitar från vänster och randig rest till höger. Varje bräda visas i egen skala. Skriv ut via projektknapparna.

## Mått och spill

För varje bräda gäller att färdiga bitar plus antal snitt gånger sågspår plus rest är lika med ursprungslängden. När sista biten når änden exakt behövs inget avslutande snitt. Annars måste hela sågspåret få plats. Två bitar på 1 200 mm ur 2 403 mm kräver ett snitt på 3 mm. Ur 2 410 mm krävs två snitt och 4 mm blir kvar. Modellen förutsätter raka, användbara ändar utan extra renskärning.

Utnyttjandet är färdig längd delad med längden på allt använt råmaterial. Totalt spill omfattar sågspår och samtliga överblivna längder. Sparbart är summan av rester som når spargränsen. Spill efter sparande drar av den summan. Spargränsen påverkar bara redovisningen.

## Sökmetod och begränsningar

| Prioritet           | Avgörande vid lika resultat, i ordning |
| ------------------- | -------------------------------------- |
| Minst totalt spill  | Färre nya brädor, lägre kostnad        |
| Lägst inköpskostnad | Mindre spill, färre nya brädor         |
| Färst nya brädor    | Mindre spill, lägre kostnad            |

Sist väljs färre använda brädor totalt. Okänd kostnad rangordnas efter kända belopp. Beräkningen i `src/features/cutting/optimizer.ts` använder heltal i tiondels millimeter och ören.

Fyra giriga strategier fyller brädor med längsta kvarvarande bit först. De jämför målet per nyttig längd, mest fylld längd, kortaste bräda och återbruk först. Vid högst 14 bitar prövas även fördelningar med förgrening och avgränsning (branch and bound), upp till 40 000 söknoder. Likvärdiga lediga längder och grenar som inte kan förbättra planen hoppas över. Endast en slutförd sådan sökning ger märkningen optimal. Annars är planen heuristisk. Vid begränsat lager kan heuristiken missa en möjlig lösning.

Högst 30 rader per grupp, 500 beställda bitar, 1–99 999 exemplar per angivet lagersaldo, längder 0,1–100 000 mm, sågspår 0–100 mm och spargräns 0–100 000 mm. Pris 0–1 000 000 kr med högst två decimaler.

## Tester

Kör `npx vitest run src/features/cutting/`. Testerna täcker React-rendering, målval, exakt sökning, decimaler, projektvalidering, brist på material och lagergränser. För 90 kombinationer av mål och orderstorlek kontrolleras bitarnas längder och antal, materialbalans per bräda och totalt spill.
