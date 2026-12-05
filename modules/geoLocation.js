
let geoFallbackUsed = false;

export async function getLocation() {
  const fallback = { countryCode: "PL", currency: { code: "PLN" } };

  try {
    // Запрос уже запущен инлайн-скриптом в <head>
    if (window.__geoPromise) return await window.__geoPromise;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);
    const url = `https://${window.location.host}/geo-api/api/check?accessKey=0439ba6e-6092-46c2-9aeb-8662065bc43c`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error("Bad API response");

    const data = await response.json();
    return data;
  } catch (err) {
    console.log("API failed, applying fallback GEO");
    geoFallbackUsed = true;
    return fallback;
  }
}

export let geoData = await getLocation();
// geoData — дефолт PL, а не ответ гео-сервиса
export const isGeoFallback = geoFallbackUsed;

import { SupportedLanguages } from "../public/data";

const browserLang = (navigator.language || "en").split("-")[0].toLowerCase();
localStorage.setItem(
  "preferredLanguage",
  SupportedLanguages.includes(browserLang) ? browserLang : "en",
);
