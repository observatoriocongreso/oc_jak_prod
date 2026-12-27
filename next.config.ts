import type { NextConfig } from "next";

// Análisis Kast se unificó con la sección /kast de Análisis: cada página lleva
// a su equivalente. La redirección es temporal (307) para que los navegadores
// no la guarden y se pueda deshacer con solo quitar este bloque.
const KAST = "https://analisis.observatoriocongreso.cl/kast";
const PAGINAS = [
  "destacados",
  "leyes",
  "explorador",
  "comisiones",
  "alianzas",
  "estado",
  "periodos",
  "metodologia",
  "preguntas-frecuentes",
  "terminos",
];

const nextConfig: NextConfig = {
  async redirects() {
    return [
      { source: "/", destination: KAST, permanent: false },
      ...PAGINAS.map((pagina) => ({
        source: `/${pagina}`,
        destination: `${KAST}/${pagina}`,
        permanent: false,
      })),
      { source: "/api/data", destination: `${KAST}/explorador`, permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Frame-Options", value: "DENY" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-DNS-Prefetch-Control", value: "on" },
        ],
      },
    ];
  },
};

export default nextConfig;
