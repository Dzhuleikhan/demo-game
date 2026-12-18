import { modalTranslations } from "../public/modalTranslations";
import { setPaymentMethods } from "./footerPayments";
import { paymentCountries } from "../public/payments";
import { geoData } from "./geoLocation";
import { availableLang } from "./language";
import { settingBonusValueAndAmount } from "./settingBonusValue";
import { countryCurrencyData } from "../public/data";
import { localizeCurrencyNames } from "./modalCurrency";

function updateContent(lang) {
  if (!availableLang.includes(lang)) {
    lang = "en";
  }
  const elements = document.querySelectorAll("[data-modal-translate]");
  elements.forEach((element) => {
    const key = element.getAttribute("data-modal-translate");
    element.innerHTML =
      modalTranslations[lang][key] || modalTranslations["en"][key];
  });
  localizeCurrencyNames(lang);
}

const preferredLanguage = localStorage.getItem("preferredLanguage");

function changeLanguage(lang) {
  // ?lang= уже учтён в preferredLanguage (getInitialLanguage)
  if (modalTranslations[lang]) {
    updateContent(lang);
  } else {
    updateContent("en");
  }
}

export function changeModalLanguage(lang) {
  if (modalTranslations[lang]) {
    updateContent(lang);
  } else {
    updateContent("en");
  }
}

async function setModalLanguage() {
  try {
    const location = geoData;
    changeLanguage(localStorage.getItem("preferredLanguage") || location.countryCode.toLowerCase());
    setPaymentMethods(paymentCountries, location.countryCode.toLowerCase());
    settingBonusValueAndAmount(location.countryCode.toLowerCase());
  } catch (error) {
    console.log(error);
    changeLanguage("en");
  }
}
setModalLanguage();
