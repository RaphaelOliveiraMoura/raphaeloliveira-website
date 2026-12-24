import { defineConfig } from "@playwright/test";

// SITE testa um site que já está de pé; NAVEGADOR aponta um Chromium instalado.
const site = process.env.SITE ?? "http://localhost:5300";
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  workers: 3,
  timeout: 60_000,
  reporter: "line",
  use: {
    baseURL: site,
    contextOptions: { reducedMotion: "reduce" },
    launchOptions: {
      executablePath: process.env.NAVEGADOR,
      // sem placa de vídeo, o Chromium desenha o 3D no processador
      args: [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-unsafe-swiftshader",
      ],
    },
  },
  webServer: process.env.SITE
    ? undefined
    : {
        command: "npm run build && npm run start",
        url: site,
        timeout: 120_000,
      },
});
