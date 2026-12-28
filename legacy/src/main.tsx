import React, { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter  } from "react-router-dom";
import App from "./App.tsx";
import ScrollToTop from "./components/ScrollToTop/ScrollToTop.tsx";
import { preloadCatalog } from "./api/catalog.ts";
import "../src/styles/final.css"

// 🚦 Sample catalog comes from the API. Preload it first so the first paint already has the data.
// If the API is unreachable the app still mounts (lists stay empty) instead of blocking forever.
const CATALOG_PATHS = [
  "listings?limit=100",
  "agents?limit=100",
  "realestate-cards?limit=100",
  "news?category=construction&limit=100",
  "news?category=housing&limit=100",
  "news?category=rental&limit=100",
];

const rootElement = document.getElementById("root");

// 🖼️ Images that are visible on first paint (or not lazy) must finish before the page is revealed.
// Otherwise they pop in after paint and push content down (CLS). Capped so a slow image cannot block the page.
function waitForVisibleImages(timeoutMs = 4000): Promise<void> {
  const pending = [...document.images].filter((img) => {
    if (img.complete) return false;
    if (img.loading !== "lazy") return true;
    const rect = img.getBoundingClientRect();
    return rect.top < window.innerHeight && rect.bottom > 0;
  });
  const loads = pending.map(
    (img) => new Promise<void>((resolve) => {
      img.addEventListener("load", () => resolve(), { once: true });
      img.addEventListener("error", () => resolve(), { once: true });
    }),
  );
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, timeoutMs));
  return Promise.race([Promise.all(loads).then(() => undefined), timeout]);
}

function mount() {
  // Hide the app until its first-paint images are ready (see waitForVisibleImages). Revealed once React commits the tree.
  rootElement.style.visibility = "hidden";
  const observer = new MutationObserver(() => {
    if (rootElement.childElementCount === 0) return;
    observer.disconnect();
    waitForVisibleImages().finally(() => {
      rootElement.style.visibility = "";
    });
  });
  observer.observe(rootElement, { childList: true });

  createRoot(rootElement).render(
    <StrictMode>
      <BrowserRouter >
      <ScrollToTop />
      <App />
      </BrowserRouter>
    </StrictMode>
  );
}

preloadCatalog(CATALOG_PATHS)
  .catch((err) => console.error("[catalog] preload failed", err))
  .finally(mount);
