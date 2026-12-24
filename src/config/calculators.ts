export const tools = [
  {
    slug: "kapoptimering",
    name: "Kapoptimerare",
    category: "Virke",
    description:
      "Planera kapning av virke, använd restbitar och jämför kostnad och spill.",
    method:
      "Lägg in varje virkeslängd med rätt lagersaldo. Kör en separat plan för varje dimension och kvalitet. Kontrollera snittbredden på en provbit.",
    example:
      "Två delar på 1 200 mm ur 2 403 mm passar exakt med ett sågspår på 3 mm. Ur 2 400 mm går samma kapning bara utan sågspår.",
  },
  {
    slug: "trall",
    name: "Trallkalkylator",
    category: "Utomhus",
    description: "Räkna ut brädrader, löpmeter och pris för din altan.",
    method:
      "Mät längden längs brädorna. Tvärs över trallen täcker varje rad en brädbredd och varje fog ett mellanrum. Räkna en fog mindre än antalet rader.",
    example:
      "Vid 2 395 mm bredd ryms 20 rader à 115 mm och 19 fogar à 5 mm. Fyra meter långa rader kräver 80 löpmeter före spill.",
  },
  {
    slug: "golv",
    name: "Golvkalkylator",
    category: "Inomhus",
    description: "Summera flera rum och få antal golvpaket inklusive spill.",
    method:
      "Dela ett L-format rum i två rektanglar utan överlapp. Lägg på spill före avrundning till paket. Gruppera bara rum där samma produkt kan användas.",
    example:
      "12 och 8 m² med 10 % spill ger 22 m². Med 2,1 m² per paket behöver du 11 paket, totalt 23,1 m².",
  },
  {
    slug: "panel",
    name: "Panelkalkylator",
    category: "Virke",
    description: "Beräkna panelåtgång med avdrag för dörrar och fönster.",
    method:
      "Dra bort öppningar från väggytan och dela nettoytan med täckbredden i meter. Mät vad en monterad bräda faktiskt tillför efter överlapp.",
    example:
      "En vägg på 10 m² med en dörr på 2 m² ger 8 m². Vid 100 mm täckbredd blir det 80 löpmeter före spill.",
  },
  {
    slug: "gips",
    name: "Gips- och skivkalkylator",
    category: "Inomhus",
    description: "Uppskatta skivor och kostnad för ett eller flera lager.",
    method:
      "Multiplicera ytan med antal lager och jämför med skivans längd gånger bredd. Kontrollera skarvar och kapbitar på en egen ritning.",
    example:
      "12 m² i två lager ger 24 m². En skiva på 1,2 × 2,5 m täcker 3 m². Ytan motsvarar åtta skivor utan spill.",
  },
  {
    slug: "farg",
    name: "Färgkalkylator",
    category: "Ytskikt",
    description: "Se hur många liter och burkar som behövs för målningen.",
    method:
      "Använd produktens täckförmåga i m² per liter och strykning. Multiplicera målningsytan med antalet strykningar innan du delar med täckförmågan.",
    example:
      "20 m² i två strykningar vid 8 m²/l kräver 5 liter. Det blir två burkar à 2,5 liter.",
  },
  {
    slug: "isolering",
    name: "Isoleringskalkylator",
    category: "Inomhus",
    description: "Räkna om yta och tjocklek till volym, paket och pris.",
    method:
      "Multiplicera ytan med tjockleken i meter. Läs av paketets täckyta för just den tjocklek du har valt. Beräkna skilda produkter separat.",
    example:
      "30 m² med 95 mm isolering ger 30 × 0,095 = 2,85 m³. Vid 4 m² per paket behövs åtta paket utan spillpåslag.",
  },
] as const;
export type CalculatorSlug = (typeof tools)[number]["slug"];
