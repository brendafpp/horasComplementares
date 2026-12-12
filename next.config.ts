import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components fica desligado: todas as telas dependem do usuário logado,
  // então não há página estática para pré-renderizar. Ver docs/01-planejamento.md.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
