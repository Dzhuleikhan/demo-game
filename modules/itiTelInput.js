import intlTelInput from "intl-tel-input/intlTelInputWithUtils";
import { Metadata } from "libphonenumber-js/core";
import minMetadata from "libphonenumber-js/metadata.min.json";
import { isValidPhoneNumber } from "libphonenumber-js";
import { otpCountriesReady } from "./phoneOtpCountries";
import { geoData, isGeoFallback } from "./geoLocation";

const getPossibleLengths = (countryCode) => {
  try {
    const meta = new Metadata(minMetadata);
    meta.selectNumberingPlan(countryCode);
    return meta.numberingPlan.possibleLengths();
  } catch {
    return null;
  }
};

const getMaxDigitsForCountry = (countryCode) => {
  const lengths = getPossibleLengths(countryCode);
  return lengths ? Math.max(...lengths) : 15;
};

const stripDuplicatedDialCode = (digits, countryCode, dialCode) => {
  if (!dialCode || !digits.startsWith(dialCode)) return digits;
  const rest = digits.slice(dialCode.length);
  const lengths = getPossibleLengths(countryCode);
  if (!rest || !lengths) return digits;
  const maxLen = Math.max(...lengths);
  if (digits.length > maxLen && rest.length <= maxLen) return rest;
  if (isValidPhoneNumber("+" + dialCode + digits)) return digits;
  if (isValidPhoneNumber("+" + digits)) return rest;
  if (lengths.includes(rest.length) && !lengths.includes(digits.length)) {
    return rest;
  }
  return digits;
};

// Национальный номер с нуля не начинается - это trunk prefix для набора внутри
// страны, в E.164 ему места нет.
const stripTrunkPrefix = (digits) => digits.replace(/^0+/, "");

const authPhoneInput = document.querySelector(".auth-phone-input");
const socialsPhoneInput = document.querySelector(".socials-phone-input");

const geoIpLookup = (success, failure) => {
  if (geoData && geoData.countryCode) {
    success(geoData.countryCode);
  } else {
    success("PL");
  }
};

const baseOptions = {
  initialCountry: "auto",
  separateDialCode: true,
  useFullscreenPopup: false,
  autoPlaceholder: "aggressive",
  geoIpLookup,
  customPlaceholder: function (selectedCountryPlaceholder) {
    return selectedCountryPlaceholder.replace(/[0-9]/g, "X");
  },
};

const fixItiLTR = (input) => {
  const container = input
    .closest(".iti")
    ?.querySelector(".iti__country-container");
  if (container) {
    container.style.left = "0px";
    container.style.right = "auto";
  }
};

export let authIti = intlTelInput(authPhoneInput, baseOptions);
export let socialsIti = intlTelInput(socialsPhoneInput, baseOptions);

fixItiLTR(authPhoneInput);
fixItiLTR(socialsPhoneInput);

/* ---------- FORMAT LOGIC ---------- */

// Позиция сразу за n-й цифрой отформатированной строки (n=0 - самое начало).
// Нужна, чтобы вернуть курсор туда же, где он стоял до переформатирования.
const caretAfterDigits = (text, n) => {
  if (n <= 0) return 0;
  let seen = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] >= "0" && text[i] <= "9" && ++seen === n) return i + 1;
  }
  return text.length;
};

const setupPhoneFormat = (input, iti) => {
  let currentFormat = null;

  const updatePhoneFormat = () => {
    const placeholder = input.getAttribute("placeholder");
    if (!placeholder) return;
    currentFormat = placeholder;
  };

  const formatPhoneValue = () => {
    // Курсор считаем В ЦИФРАХ, а не в символах: разделители при переформатировании
    // сдвигаются, а количество цифр слева от курсора - нет. Без этого курсор
    // улетал в конец номера при любой правке в середине.
    const selStart = input.selectionStart ?? input.value.length;
    const digitsBeforeCaret = (input.value.slice(0, selStart).match(/\d/g) || [])
      .length;

    const countryData = iti.getSelectedCountryData();
    const countryCode = countryData.iso2?.toUpperCase();
    const dialCode = countryData.dialCode;
    const maxDigits = getMaxDigitsForCountry(countryCode);
    // Внешний вызов нужен для вставки вида "0048 501 234 567": сначала снимается
    // префикс выхода на межгород, потом дублирующий код страны, потом остаток.
    const raw = stripTrunkPrefix(
      stripDuplicatedDialCode(
        stripTrunkPrefix(input.value.replace(/\D/g, "")),
        countryCode,
        dialCode,
      ),
    );
    const digits = raw.slice(0, maxDigits);

    // Цифр могло стать меньше, чем было слева от курсора (обрезка по maxDigits,
    // снятие ведущего нуля или дубля кода страны) - прижимаем к последней цифре.
    const caretDigits = Math.min(digitsBeforeCaret, digits.length);

    if (digits.length === 0) {
      input.value = "";
      return;
    }

    if (!currentFormat) {
      input.value = digits;
      const caret = caretAfterDigits(digits, caretDigits);
      input.setSelectionRange(caret, caret);
      return;
    }

    const templateDigits = (currentFormat.match(/X/g) || []).length;

    let formatted = "";
    let digitIndex = 0;

    for (let i = 0; i < currentFormat.length; i++) {
      if (currentFormat[i] === "X") {
        if (digitIndex < digits.length) {
          formatted += digits[digitIndex++];
        } else {
          formatted += "X";
        }
      } else {
        formatted += currentFormat[i];
      }
    }

    if (digits.length > templateDigits) {
      formatted += digits.slice(templateDigits);
    }

    input.value = formatted;
    const caret = caretAfterDigits(formatted, caretDigits);
    input.setSelectionRange(caret, caret);
  };

  input.addEventListener("focus", updatePhoneFormat);
  input.addEventListener("input", formatPhoneValue);
  input.addEventListener("countrychange", () => {
    currentFormat = null;
    input.value = "";
    updatePhoneFormat();
  });
};

setupPhoneFormat(authPhoneInput, authIti);
setupPhoneFormat(socialsPhoneInput, socialsIti);

// | ПОКАЗ ТЕЛЕФОНА (phoneOtpCountries)
// Вкладка Phone auth-формы и поле телефона соц-формы видны как раньше, пока нет
// решения. Гео нет в списке SMS-стран ГБ — решение "hidden" (номер с такой
// страной всё равно не сохранится): auth-форма прячет вкладку Phone и, если она
// была выбрана, переключается на Email; соц-форма прячет поле телефона и шлёт
// регистрацию с phone="". Формы слушают событие phoneInput:decided.
// Гео здесь уже известно (top-level await в geoLocation), ждём только список.
// Fail open — "shown", то есть ровно как раньше: списка нет (ошибка, таймаут),
// гео — дефолт, а не ответ сервера (isGeoFallback), решения нет за 2,5 с
// после запуска модуля (поздно прятать вкладку под руками игрока), любой сбой.
// Игрок уже начал вводить номер до решения — тоже "shown": ввод не ломаем.
// Решение принимается один раз.
const DECIDE_TIMEOUT_MS = 2500;
let phoneState = "pending";
let phoneTypedBeforeDecision = false;

[authPhoneInput, socialsPhoneInput].forEach((input) => {
  input?.addEventListener("input", () => {
    if (phoneState === "pending") phoneTypedBeforeDecision = true;
  });
});

const setPhoneState = (state) => {
  if (phoneState === state) return;
  phoneState = state;
  window.__phoneDecided = true;
  window.dispatchEvent(
    new CustomEvent("phoneInput:decided", { detail: { state } }),
  );
};

const decidePhone = (state) => {
  if (phoneState === "pending") setPhoneState(state);
};

export const isPhoneInputHidden = () => phoneState === "hidden";

setTimeout(() => decidePhone("shown"), DECIDE_TIMEOUT_MS);

otpCountriesReady
  .then((otpCountries) => {
    if (phoneState !== "pending") return;
    const geoCountry = (geoData?.countryCode || "").toLowerCase();
    if (
      !otpCountries ||
      !geoCountry ||
      isGeoFallback ||
      otpCountries.has(geoCountry) ||
      phoneTypedBeforeDecision
    ) {
      return decidePhone("shown");
    }
    decidePhone("hidden");
  })
  .catch(() => decidePhone("shown"));
