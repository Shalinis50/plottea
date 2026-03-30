import js from "@eslint/js";
import nextConfig from "eslint-config-next";
import globals from "globals";

const config = [
  {
    ignores: [".next/**", "node_modules/**"]
  },
  js.configs.recommended,
  ...nextConfig,
  {
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node
      }
    }
  }
];

export default config;
