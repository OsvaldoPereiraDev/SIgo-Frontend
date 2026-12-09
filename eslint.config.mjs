import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

export default [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  {
    rules: {
      // O módulo usa consultas Supabase dinâmicas; a tipagem será endurecida
      // por etapas sem bloquear a compilação inicial do ambiente.
      "@typescript-eslint/no-explicit-any": "warn",
      "@typescript-eslint/no-unused-vars": ["warn", { "argsIgnorePattern": "^_", "varsIgnorePattern": "^_" }],
      // As ligações internas serão migradas para next/link numa revisão funcional.
      "@next/next/no-html-link-for-pages": "warn"
    }
  }
];
