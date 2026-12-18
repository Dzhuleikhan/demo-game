import { SupportedLanguages, countryLanguagesMap } from "../public/data";
import { translations } from "../public/translations";

let geoFallbackUsed = false;

export async function getLocation() {
  const fallback = { countryCode: "PL", currency: { code: "PLN" } };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2500);

  try {
    // Запрос уже запущен инлайн-скриптом в <head>
    if (window.__geoPromise) return await window.__geoPromise;

    const url = `https://${window.location.host}/geo-api/api/check?accessKey=0439ba6e-6092-46c2-9aeb-8662065bc43c`;
    const response = await fetch(url, { signal: controller.signal });

    if (!response.ok) throw new Error("Bad API response");

    const data = await response.json();
    return data;
  } catch (err) {
    console.log("API failed, applying fallback GEO");
    geoFallbackUsed = true;
    return fallback;
  } finally {
    clearTimeout(timer);
  }
}

export let geoData = await getLocation();
// geoData — дефолт PL, а не ответ гео-сервиса
export const isGeoFallback = geoFallbackUsed;

// Checking language
export const getSupportedLanguage = (countryCode) => {
  if (countryCode === "NG") {
    const nigerianLangs = countryLanguagesMap["NG"];
    const browserLangs = (navigator.languages?.length ? navigator.languages : [navigator.language])
      .map((l) => l.split("-")[0].toLowerCase());
    const matched = browserLangs.find(
      (lang) => nigerianLangs.includes(lang) && SupportedLanguages.includes(lang)
    );
    return matched || "ha";
  }
  if (countryCode in countryLanguagesMap) {
    const languages = countryLanguagesMap[countryCode];
    for (let language of languages) {
      if (SupportedLanguages.includes(language)) {
        return language;
      }
    }
  }
  return "en";
};

// Коды браузера, расходящиеся с кодами наших словарей.
// В эталоне (CASH_Joker) здесь ещё есть da → dk, нам он НЕ нужен: датский у нас
// лежит под кодом da, как его и шлёт браузер.
const BROWSER_LANG_ALIASES = {
  no: "nb", // норвежский: браузер шлёт макро-код
  nn: "nb", // нюнорск отдаём на букмоле
};

// Любая ошибка чтения ?lang= не должна ронять ленд — тогда берём язык браузера
const getUrlLanguage = () => {
  try {
    const urlLang =
      new URLSearchParams(window.location.search).get("lang") ?? "";
    const code = urlLang.trim().toLowerCase().split(/[-_]/)[0];
    const lang = BROWSER_LANG_ALIASES[code] ?? code;

    return SupportedLanguages.includes(lang) && translations[lang] ? lang : null;
  } catch {
    return null;
  }
};

// Язык ленда: ?lang= из URL, затем язык браузера; не поддерживаем их — en.
// Считаем здесь, а не в language.js: значение уходит в /api/register как lang,
// а формы читают localStorage раньше, чем language.js успевает отработать.
export const getInitialLanguage = () => {
  const urlLang = getUrlLanguage();
  if (urlLang) return urlLang;

  const browserLang = navigator.language.split("-")[0];
  const lang = BROWSER_LANG_ALIASES[browserLang] ?? browserLang;

  return SupportedLanguages.includes(lang) ? lang : "en";
};

localStorage.setItem("preferredLanguage", getInitialLanguage());
