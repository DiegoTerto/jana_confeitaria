import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // Só afeta `next dev`: permite abrir o servidor de desenvolvimento pelo
  // celular na rede local (ex.: http://192.168.1.57:3000).
  allowedDevOrigins: ["192.168.*.*"],
};

export default config;
