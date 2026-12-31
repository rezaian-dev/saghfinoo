// Shabnam (Persian UI font), self-hosted. next/font preloads it and avoids layout shift.
import localFont from "next/font/local";

export const shabnam = localFont({
  display: "swap",
  variable: "--font-app",
  src: [
    { path: "../assets/fonts/shabnam/shabnam-thin.woff2", weight: "100", style: "normal" },
    { path: "../assets/fonts/shabnam/shabnam-light.woff2", weight: "300", style: "normal" },
    { path: "../assets/fonts/shabnam/shabnam-regular.woff2", weight: "400", style: "normal" },
    { path: "../assets/fonts/shabnam/shabnam-medium.woff2", weight: "500", style: "normal" },
    { path: "../assets/fonts/shabnam/shabnam-bold.woff2", weight: "700", style: "normal" },
  ],
});
