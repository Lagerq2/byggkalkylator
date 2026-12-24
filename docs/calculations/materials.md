# Materialkalkylatorerna

`src/features/materials/MaterialCalculator.tsx` exporterar React-komponenten `MaterialCalculator` som tar en slug. Fält, exempelvärden, gränser och beräkningar finns i `src/features/materials/calculators/`. Priserna är redigerbara exempel i kronor. Kostnaden gäller hela inköpet och inkluderar inga andra utgifter.

## Beräkningar och antaganden

- **trall** – Längden följer brädorna. Antalet rader är (bredd + fog) / (brädbredd + fog) i samma enhet, avrundat uppåt. Löpmeter är antal rader × längd. Ange tillgängliga längder i meter separerade med semikolon, exempelvis `3,6; 4,2; 4,8`. Varje rad fylls med längsta brädan tills återstående längd ryms på en bräda. Välj då kortaste som räcker. Kapspill redovisas separat. Spillprocenten läggs på antalet brädor per längd före avrundning uppåt. Priset gäller per inköpt löpmeter. Skissen visar samma skarvar på varje rad. Ingen optimering av restbitar, sågspår, regelplacering eller förskjutning av skarvar ingår. Sista raden kan behöva klyvas.
- **golv** – För varje rektangulärt rum multipliceras längd × bredd med 1 + spill / 100. Summera innan antalet paket avrundas. Alla rum använder samma produkt. Kostnad per kvadratmeter är inköpskostnad delad med golvyta före spill.
- **panel** – Från varje vägg dras sammanlagd dörr- och fönsteryta. Avdragen måste lämna positiv yta på varje vägg. Total nettoyta delad med effektiv täckbredd i meter ger löpmeter. Lägg på spill och dela med brädlängden för att få antal hela brädor avrundat uppåt. Återanvändning av kapbitar förutsätts. Kostnaden baseras på inköpta löpmeter.
- **gips** – Nettoåtgång är yta × lager. Efter spillpåslag delas behovet med skivytan och avrundas till hela skivor. Uppskattat spill är inköpt yta minus nettoåtgång. Skivlayout, skarvar och kapning måste kontrolleras separat.
- **farg** – Liter är målningsyta × strykningar / täckförmåga per strykning. Dela med burkstorlek och avrunda uppåt. Överskott är inköpta liter minus behov.
- **isolering** – Volym är nettoyta × tjocklek i mm / 1 000. Paketens täckyta ska avse vald tjocklek. För isolering och golv är överskottet inköpt yta minus behov inklusive spill. Kostnaden baseras på hela paket.

## Projekt och tester

`src/features/materials/validation.ts` läser fält som strängar med decimalpunkt eller decimalkomma och högst fyra decimaler, tre för listan med brädlängder. Rum och väggar har index från noll i fältnamnen och kan vara 1–50 stycken. Import via `ProjectActions` använder samma validering som formuläret. Saknade eller extra fält, fel datatyp och värden utanför fältgränserna ger tom inköpslista. Avrundning för visning görs efter beräkning.

Kör `npx vitest run src/features/materials/calculators.test.ts` för beräkningsexempel, avrundningsgränser och projektvalidering.
