import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import CuttingCalculator from "./CuttingCalculator";

it("renderar kapunderlag, resultat och projektåtgärder i ordning", () => {
  const html = renderToStaticMarkup(<CuttingCalculator />);
  expect(html).toMatch(
    /class="calculator".*class="inputs".*class="results".*Kaplista per bräda.*Skriv ut/s,
  );
  expect(html.match(/class="cut-board"/g)).toHaveLength(3);
  expect(html).toContain("1 st × 3600 mm");
});
