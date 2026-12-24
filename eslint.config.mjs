import ts from "typescript-eslint";
import astro from "eslint-plugin-astro";
export default [...ts.configs.recommended, ...astro.configs.recommended];
