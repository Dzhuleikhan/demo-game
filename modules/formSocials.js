import gsap from "gsap";
import horizontalLoop from "./marquee";
import { Power1 } from "gsap";
import { socialsIti, isPhoneInputHidden } from "./itiTelInput.js";
import {
  getUrlParameter,
  removeUrlParameter,
  addUrlParameter,
  getTestUserParams,
} from "./params.js";
import { goToRegister } from "./regTest.js";
import { hiddenSelect } from "./hiddenSelect.js";
import { newDomain } from "./fetchingDomain.js";
import { geoData } from "./geoLocation.js";
import {
  checkPhoneAvailability,
  getPhoneStatus,
} from "./phoneAvailability.js";
import {
  checkEmailAvailability,
  getEmailStatus,
  normalizeEmail,
} from "./emailAvailability.js";

const PHONE_ONLY_COUNTRIES = [];
const hideEmail = false;
const isPhoneOnlyMode =
  PHONE_ONLY_COUNTRIES.includes(geoData.countryCode) || hideEmail;

// | SHOWING BONUS BASED ON PARAMS

const bonusSumAndWager = [
  { currency: "EUR", amount: 30 },
  { currency: "USD", amount: 30 },
  { currency: "CAD", amount: 48 },
  { currency: "NZD", amount: 60 },
  { currency: "AUD", amount: 50 },
  { currency: "ARS", amount: 50000 },
  { currency: "COP", amount: 125000 },
  { currency: "CLP", amount: 31860 },
  { currency: "MXN", amount: 600 },
  { currency: "BRL", amount: 175 },
  { currency: "TRY", amount: 1595 },
  { currency: "INR", amount: 3340 },
  { currency: "AZN", amount: 60 },
  { currency: "UZS", amount: 419460 },
  { currency: "IDR", amount: 609660 },
  { currency: "UAH", amount: 1550 },
  { currency: "BDT", amount: 4312 },
  { currency: "KGS", amount: 3085 },
  { currency: "KZT", amount: 16278 },
  { currency: "XOF", amount: 19679 },
  { currency: "HUF", amount: 10000 },
  { currency: "XAF", amount: 12000 },
  { currency: "GHS", amount: 400 },
  { currency: "DKK", amount: 225 },
  { currency: "EGP", amount: 1887 },
  { currency: "ZMW", amount: 656 },
  { currency: "KES", amount: 4540 },
  { currency: "CHF", amount: 30 },
  { currency: "MAD", amount: 325 },
  { currency: "NGN", amount: 48324 },
  { currency: "NOK", amount: 327 },
  { currency: "PLN", amount: 125 },
  { currency: "RWF", amount: 51381 },
  { currency: "RON", amount: 155 },
  { currency: "TZS", amount: 91550 },
  { currency: "UGX", amount: 132150 },
  { currency: "CZK", amount: 750 },
  { currency: "ZAR", amount: 600 },
  { currency: "SLL", amount: 135 },
  { currency: "ISK", amount: 4200 },
];

function getAmountForCurrency(currencyCode) {
  const item = bonusSumAndWager.find((p) => p.currency === currencyCode);
  return item ? item.amount : 30;
}

function getCurrencyOrDefault(currencyCode) {
  const exists = bonusSumAndWager.some((p) => p.currency === currencyCode);
  return exists ? currencyCode : "EUR";
}

const modalType = getUrlParameter("modal");

if (modalType === "socials") {
  addUrlParameter("landType", "ndb");
}

// Когда из двух вкладок (почта/телефон) на экране осталась одна, переключать
// нечего — гасим у неё клик. pointer-events-none заодно убирает и курсор-палец,
// и подсветку group-hover у иконки с подписью, поэтому одиночная вкладка
// читается как обычный заголовок формы, а не как кнопка.
// Оба класса уже встречаются в index.html, так что Tailwind их сгенерирует:
// content в tailwind.config.js — только "./*.{html,js}", modules/ он НЕ сканирует.
const syncFormTabsInteractivity = () => {
  const visibleTabs = [
    ...document.querySelectorAll(".socials-form-type-btn"),
  ].filter((tab) => !tab.classList.contains("hidden"));
  const onlyOneTab = visibleTabs.length < 2;

  visibleTabs.forEach((tab) => {
    tab.classList.toggle("pointer-events-none", onlyOneTab);
    tab.classList.toggle("cursor-pointer", !onlyOneTab);
  });
};

export function setNewBonusBasedOnParams(currencyCode) {
  const landType = getUrlParameter("landType");
  if (landType) {
    document.querySelector(".form-type-buttons").style.gridTemplateColumns =
      "1fr";

    // method-type=phone должен вести себя как phone-only режим:
    // показываем телефонную вкладку как единственный заголовок.
    const isPhoneTab =
      isPhoneOnlyMode || getUrlParameter("method-type") === "phone";
    // Исключение: гео без SMS-провайдера ГБ, и hideSocialsPhoneTab уже переключил
    // форму на Email — Phone обратно не возвращаем (иначе вкладка Phone при formTab=email).
    const phoneSwitchedToEmail = isPhoneInputHidden() && formTab === "email";

    if (isPhoneTab && !phoneSwitchedToEmail) {
      const emailTabBtn = document.querySelector(
        ".socials-form-type-btn[data-tab='email']",
      );
      const phoneTabBtn = document.querySelector(
        ".socials-form-type-btn[data-tab='phone']",
      );
      const emailGroup = document.querySelector(".socials-form-group-email");
      const phoneGroup = document.querySelector(".socials-form-group-phone");

      emailTabBtn.classList.add("hidden");
      emailTabBtn.classList.remove("active");
      phoneTabBtn.classList.remove("hidden");
      phoneTabBtn.classList.add("active");

      emailGroup.classList.remove("active");
      emailGroup.classList.add("hidden");
      phoneGroup.classList.add("active");
    } else {
      document
        .querySelector(".socials-form-type-btn[data-tab='phone']")
        .classList.add("hidden");
    }

    // выше одна из вкладок скрыта — оставшейся клик уже не нужен
    syncFormTabsInteractivity();

    addUrlParameter("currency", getCurrencyOrDefault(currencyCode));
    addUrlParameter("sumAmount", getAmountForCurrency(currencyCode));
    addUrlParameter("wager", 20);

    const bonusSumAmount = document.querySelector(".bonus-sum-amount");
    const bonusSumCurrency = document.querySelector(".bonus-sum-currency");
    const bonusSumWager = document.querySelector(".bonus-sum-wager");
    const bonusSumWagerAmount = document.querySelector(
      ".bonus-sum-wager-amount",
    );

    const sumAmount = getUrlParameter("sumAmount");
    const currency = getUrlParameter("currency");
    const wager = getUrlParameter("wager");

    document.querySelector(".bonus-input-current").classList.add("hidden");
    document.querySelector(".bonus-input-dynamic").classList.remove("hidden");
    document.querySelector(".sign-up-text-current").classList.add("hidden");
    document.querySelector(".sign-up-text-dynamic").classList.remove("hidden");

    bonusSumAmount.textContent = sumAmount;
    bonusSumCurrency.textContent = currency;

    document.querySelector(".bonus-subtext-current").classList.add("hidden");

    if (wager) {
      document.querySelector(".bonus-subtext-current").classList.add("hidden");
      document
        .querySelector(".bonus-subtext-dynamic")
        .classList.remove("hidden");
      bonusSumWagerAmount.textContent = wager || "20";
    } else {
      bonusSumWager.style.display = "none";
    }
  } else {
    removeUrlParameter(landType);
  }
}

// | SOCIALS FORM VALIDATING AND SUBMITTING
export let formStepCount = 1;
const formSteps = document.querySelectorAll(".socials-form-step");

// Курсор ставим в первое НЕзаполненное поле открытого шага, иначе игрок
// сначала целится в инпут и только потом печатает.
// Что пропускаем:
//   hidden — так лежит валюта на шаге 2 (<input type="hidden">);
//   radio/checkbox/disabled/readonly — печатать там нечего;
//   .iti__search-input — поиск стран у телефона (intl-tel-input, countrySearch):
//   в DOM он идёт РАНЬШЕ самого телефона, но полем формы не является;
//   невидимые (offsetParent === null) — закрытые шаги и НЕактивная вкладка
//   (у .socials-form-group без .active стоит display: none), поэтому один и тот
//   же хелпер обслуживает и смену шага, и переключение email/phone;
//   заполненные — иначе по «Назад» фокус вставал бы в уже введённые данные и
//   без нужды поднимал клавиатуру. Телефон читается как пустой корректно:
//   при separateDialCode код страны живёт вне value.
// Все поля шага заполнены — не фокусируем ничего.
const focusFirstField = (step) => {
  const stepEl = document.querySelector(`.socials-form-step-${step}`);

  const field = [
    ...(stepEl?.querySelectorAll(
      "input:not([type='hidden']):not([type='radio']):not([type='checkbox']):not([disabled]):not([readonly]):not(.iti__search-input)",
    ) || []),
  ].find((el) => el.offsetParent !== null && el.value.trim() === "");

  // без rAF намеренно: changingFormSteps зовётся из обработчика клика, и на
  // iOS Safari клавиатура поднимается только внутри пользовательского жеста
  field?.focus({ preventScroll: true });
};

const changingFormSteps = (stepCount) => {
  formSteps.forEach((step) => {
    if (step) {
      formSteps.forEach((el) => {
        el.classList.add("hidden");
      });
      document
        .querySelector(`.socials-form-step-${stepCount}`)
        .classList.remove("hidden");
    }
  });

  focusFirstField(stepCount);
};
changingFormSteps(formStepCount);

// Стартовый фокус ставим не по событию документа, а когда поле РЕАЛЬНО стало
// видимым, иначе focusFirstField отрабатывает вхолостую. Порядок на загрузке:
//   • params.js вешает .active на модалку — он статическая ЗАВИСИМОСТЬ этого
//     модуля (см. import выше), поэтому к моменту тела formSocials модалка
//     уже открыта;
//   • но вся страница .wrapper лежит под display:none, пока language.js
//     (импортируется в main.js ПОЗЖЕ) не снимет с неё hidden в initLanguage() —
//     до этого ни одно поле не фокусируемо, offsetParent у всех null;
//   • на DOMContentLoaded вешаться бесполезно: в geoLocation.js стоит top-level
//     await на запрос гео, а модуль с TLA по спеке НЕ задерживает DCL — весь
//     бандл отрабатывает уже после него.
// Итог: ждём снятия hidden с .wrapper и фокусим ровно один раз.
const pageWrapper = document.querySelector(".wrapper");
if (pageWrapper && pageWrapper.classList.contains("hidden")) {
  const wrapperShownObserver = new MutationObserver(() => {
    if (pageWrapper.classList.contains("hidden")) return;
    wrapperShownObserver.disconnect(); // фокусим только первый показ
    focusFirstField(formStepCount);
  });
  wrapperShownObserver.observe(pageWrapper, {
    attributes: true,
    attributeFilter: ["class"],
  });
} else {
  focusFirstField(formStepCount);
}

const formModals = document.querySelectorAll(".form-modal-socials");

let formTabParam = getUrlParameter("method-type");

let formTab = isPhoneOnlyMode || formTabParam === "phone" ? "phone" : "email";

formModals.forEach((modal) => {
  if (modal) {
    const formTypeBtns = document.querySelectorAll(".socials-form-type-btn");
    const formGroups = document.querySelectorAll(".socials-form-group");

    const formStep1 = modal.querySelector(".socials-form-step-1");
    const formStep2 = modal.querySelector(".socials-form-step-2");
    const formStepBtnPrev = document.querySelector(".form-step-btn-prev");

    // STEP 1
    if (formStep1) {
      const formStepBtnNext = formStep1.querySelector(".form-step-btn-next");

      // Validating Email input
      const emailRegEx =
        /^(?!.*\.\.)(?=.{1,254}$)[a-zA-Z0-9](?:[a-zA-Z0-9!#$%&'*+/=?^_`{|}~.-]{0,62}[a-zA-Z0-9])?@(?:\[(?:\d{1,3}\.){3}\d{1,3}\]|(?:[a-zA-Z0-9\u00c0-\u1fff\u3005-\ud7ff](?:[a-zA-Z0-9\u00c0-\u1fff\u3005-\ud7ff-]{0,61}[a-zA-Z0-9\u00c0-\u1fff\u3005-\ud7ff])?\.)+(?:[a-zA-Z\u00c0-\u1fff\u3005-\ud7ff]{2,63}|[xX][nN]--[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,57}[a-zA-Z0-9])?))$/;
      const formGroupEmail = formStep1.querySelector(
        ".socials-form-group-email",
      );
      const emalInput = formGroupEmail.querySelector(".email-input");

      // | ПРОВЕРКА СУЩЕСТВОВАНИЯ ПОЧТЫ В ГБ (check-available, fail-open).
      // Ленд для входа: available:false (почта есть) → шаг 2 (пароль),
      // available:true (почты нет) → редирект на регистрацию на проде,
      // ошибка/таймаут → шаг 2 (вход).
      const currentEmail = () => normalizeEmail(emalInput.value);
      const emailSpinnerEl = formStep1.querySelector(".socials-email-spinner");
      const isEmailFormatValid = () => emailRegEx.test(emalInput.value.trim());

      const updateEmailSpinner = () => {
        if (!emailSpinnerEl) return;
        const st = getEmailStatus(currentEmail());
        emailSpinnerEl.classList.toggle(
          "hidden",
          !(isEmailFormatValid() && !!st && st.pending),
        );
      };

      // Цвет поля почты только по формату (зовётся на blur, НЕ во время набора).
      const updateEmailColor = () => {
        const icon = formGroupEmail.querySelector(".not-valid-icon");
        const v = emalInput.value.trim();
        const state = v === "" ? "none" : emailRegEx.test(v) ? "valid" : "format";
        formGroupEmail.classList.toggle("valid", state === "valid");
        formGroupEmail.classList.toggle("not-valid", state === "format");
        formGroupEmail.classList.remove("eg-bad");
        icon?.classList.toggle("hidden", state !== "format");
      };

      // Заранее запрашиваем проверку на blur, чтобы клик по кнопке не ждал.
      const maybeCheckEmail = () => {
        if (!isEmailFormatValid()) return;
        checkEmailAvailability(currentEmail()).then(updateEmailSpinner);
        updateEmailSpinner();
      };

      const recalcEmailBtn = () => {
        formStepBtnNext.disabled = !isEmailFormatValid();
      };

      emalInput.addEventListener("focusout", () => {
        recalcEmailBtn();
        maybeCheckEmail();
        updateEmailColor();
      });

      emalInput.addEventListener("input", () => {
        formGroupEmail.classList.remove("not-valid", "eg-bad", "valid");
        formGroupEmail.querySelector(".not-valid-icon")?.classList.add("hidden");
        updateEmailSpinner();
        recalcEmailBtn();
      });

      // Phone validation
      const formGroupPhone = formStep1.querySelector(
        ".socials-form-group-phone",
      );
      const phoneInput = formGroupPhone.querySelector(".phone-input");

      // | ПРОВЕРКА СУЩЕСТВОВАНИЯ ТЕЛЕФОНА В ГБ (check-available, fail-open).
      const phoneE164 = () =>
        `+${socialsIti.getSelectedCountryData().dialCode}${phoneInput.value.replace(/\D/g, "")}`;
      const phoneSpinnerEl = formStep1.querySelector(".socials-phone-spinner");

      const updatePhoneSpinner = () => {
        if (!phoneSpinnerEl) return;
        const st = getPhoneStatus(phoneE164());
        phoneSpinnerEl.classList.toggle(
          "hidden",
          !(socialsIti.isValidNumber() && !!st && st.pending),
        );
      };

      const recalcPhoneBtn = () => {
        if (formTab === "phone")
          formStepBtnNext.disabled = !socialsIti.isValidNumber();
      };

      function validatePhoneNumber() {
        let ok = false;
        const icon = formGroupPhone.querySelector(".not-valid-icon");
        if (phoneInput.value === "") {
          formGroupPhone.classList.remove("not-valid");
          icon?.classList.add("hidden");
        } else if (socialsIti.isValidNumber()) {
          formGroupPhone.classList.remove("not-valid");
          icon?.classList.add("hidden");
          ok = true;
        } else {
          formGroupPhone.classList.add("not-valid");
          icon?.classList.remove("hidden");
        }
        recalcPhoneBtn();
        return ok;
      }

      phoneInput.addEventListener("focusout", () => {
        validatePhoneNumber();
        if (socialsIti.isValidNumber()) {
          checkPhoneAvailability(phoneE164()).then(updatePhoneSpinner);
          updatePhoneSpinner();
        }
      });

      phoneInput.addEventListener("input", () => {
        recalcPhoneBtn();
        updatePhoneSpinner();
      });

      phoneInput.addEventListener("countrychange", () => {
        recalcPhoneBtn();
        updatePhoneSpinner();
      });

      const advanceToStep2 = () => {
        formStepCount = 2;
        changingFormSteps(formStepCount);
        formStepBtnPrev?.classList.remove("hidden");
      };

      // Игрока нет в ГБ → на регистрацию на проде со всеми параметрами ленда.
      const goToSignUp = () => {
        const url = new URL(`https://${newDomain}/`);
        url.searchParams.set("modal", "auth");
        url.searchParams.set("mode", "sign-up");
        const params = {
          promocode: getUrlParameter("promocode"),
          cid: getUrlParameter("cid"),
          partner: getUrlParameter("partner"),
          offer: getUrlParameter("offer"),
          lang: localStorage.getItem("preferredLanguage"),
        };
        Object.entries(params).forEach(([key, value]) => {
          if (value) url.searchParams.set(key, value);
        });
        goToRegister(url.toString());
      };

      let isStep1Checking = false;

      formStepBtnNext.addEventListener("click", (e) => {
        e.preventDefault();
        if (isStep1Checking || formStepCount !== 1) return;

        const tab = formTab;
        let key;
        let check;
        let getStatus;
        let onSettled;
        if (tab === "email") {
          if (!isEmailFormatValid()) {
            formStepBtnNext.disabled = true;
            updateEmailColor();
            return;
          }
          key = currentEmail();
          check = () => checkEmailAvailability(key);
          getStatus = () => getEmailStatus(key);
          onSettled = updateEmailSpinner;
        } else if (tab === "phone") {
          if (!socialsIti.isValidNumber()) {
            validatePhoneNumber();
            return;
          }
          key = phoneE164();
          check = () => checkPhoneAvailability(key);
          getStatus = () => getPhoneStatus(key);
          onSettled = updatePhoneSpinner;
        } else {
          return;
        }

        isStep1Checking = true;
        formStepBtnNext.disabled = true;
        let promise;
        try {
          promise = Promise.resolve(check());
        } catch {
          promise = Promise.resolve(null);
        }
        onSettled();
        promise
          .catch(() => {})
          .finally(() => {
            isStep1Checking = false;
            formStepBtnNext.disabled = false;
            try {
              onSettled();
            } catch {}
            const sameInput =
              formTab === tab &&
              formStepCount === 1 &&
              (tab === "email" ? currentEmail() : phoneE164()) === key;
            if (!sameInput) {
              if (formTab === "email") recalcEmailBtn();
              else recalcPhoneBtn();
              return;
            }
            let result = null;
            try {
              result = getStatus();
            } catch {}
            if (result && !result.errored && result.available === true) {
              goToSignUp();
            } else {
              advanceToStep2();
            }
          });
      });

      if (formStepBtnPrev) {
        formStepBtnPrev.addEventListener("click", () => {
          formStepCount--;
          changingFormSteps(formStepCount);
          formStepBtnPrev.classList.add("hidden");
        });
      }

      // Changing tabs in step 1
      formTypeBtns.forEach((btn) => {
        if (btn) {
          btn.addEventListener("click", (e) => {
            let tab = e.target.getAttribute("data-tab");
            formTypeBtns.forEach((el) => {
              el.classList.remove("active");
            });
            btn.classList.add("active");
            formTab = tab;

            if (tab === "email") {
              formGroupPhone.classList.remove("not-valid");
              phoneInput.value = "";
              recalcEmailBtn();
            }
            if (tab === "phone") {
              formGroupEmail.classList.remove("not-valid");
              emalInput.value = "";
              updateEmailColor(); // почта очищена → снять зелёную рамку
              recalcPhoneBtn();
            }

            formGroups.forEach((group) => {
              group.classList.remove("active");
            });
            document
              .querySelector(`.socials-form-group-${tab}`)
              .classList.add("active");

            // вкладка сменилась — курсор в поле нового канала
            focusFirstField(formStepCount);
          });
        }
      });
    }

    // STEP 2
    if (formStep2) {
      const formStepBtnNext = formStep2.querySelector(".form-step-btn-next");

      // Password validation
      const formGroupPassword = formStep2.querySelector(
        ".socials-form-group-password",
      );
      const passwordInput = formGroupPassword.querySelector(".password-input");
      const passwordShowIcon =
        formGroupPassword.querySelector(".show-password-btn");

      if (formGroupPassword) {
        passwordShowIcon.addEventListener("click", () => {
          if (passwordInput.type === "password") {
            passwordInput.setAttribute("type", "text");
            passwordShowIcon.src = "./img/password-visible.svg";
          } else {
            passwordInput.setAttribute("type", "password");
            passwordShowIcon.src = "./img/password-invisible.svg";
          }
        });
      }

      const passwordErrorIcon =
        formGroupPassword.querySelector(".not-valid-icon");

      const setPasswordError = (on) => {
        formGroupPassword.classList.toggle("not-valid", on);
        passwordErrorIcon.classList.toggle("hidden", !on);
      };

      const isStep2Valid = () => passwordInput.value.length >= 6;

      const recalcStep2Btn = () => {
        formStepBtnNext.disabled = !isStep2Valid();
      };

      // Пустое поле — это ещё НЕ ошибка: пользователь ничего не вводил.
      // Иначе на шаге 2 подсветка вылезала сразу при переходе: focusFirstField
      // ставит курсор в пароль, а на iOS фокус тут же отскакивает (панель
      // автозаполнения/клавиатура), пустое поле получает focusout — и красится.
      // Ошибку показываем только когда ВВЕДЁННЫЙ пароль не прошёл проверку.
      const validatePassword = () => {
        const { value } = passwordInput;
        setPasswordError(value.length > 0 && value.length < 6);
        // Состояние кнопки считает только recalcStep2Btn. Раньше validatePassword
        // сам ставил disabled = false по одной длине пароля, и focusout включал
        // кнопку в обход снятого согласия.
        recalcStep2Btn();
      };

      passwordInput.addEventListener("focusout", validatePassword);
      passwordInput.addEventListener("input", () => {
        // Во время набора ошибку только СНИМАЕМ, но не ставим: краснеть на
        // втором введённом символе — шум. Поставится на focusout, если надо.
        if (passwordInput.value.length >= 6) setPasswordError(false);
        recalcStep2Btn();
      });
    }
  }
});

// | ВКЛАДКА PHONE ДЛЯ ГЕО БЕЗ SMS-ПРОВАЙДЕРА ГБ (решение — itiTelInput.js)
// Прячем вкладку Phone; если была выбрана она (method-type=phone или isPhoneOnlyMode),
// переключаемся на Email тем же кликом по вкладке, что и игрок: тот же сброс
// телефона, пересчёт кнопки и смена групп полей. Регистрация уйдёт type=email.
// Ошибка не должна ронять модуль: вкладки остаются как есть, Phone прячем
// только после успешного переключения на Email (проверяем по DOM). Не вышло —
// возвращаем Phone вручную, без повторного клика через тот же обработчик.
// setNewBonusBasedOnParams (через 500 мс после старта) Phone обратно не показывает.
const restoreSocialsPhoneTab = (phoneTab, emailTab) => {
  formTab = "phone";
  emailTab.classList.remove("active");
  emailTab.classList.add("hidden");
  phoneTab.classList.remove("hidden");
  phoneTab.classList.add("active");
  document.querySelector(".socials-form-group-email")?.classList.remove("active");
  document.querySelector(".socials-form-group-phone")?.classList.add("active");
};

const hideSocialsPhoneTab = () => {
  try {
    const phoneTab = document.querySelector(
      ".socials-form-type-btn[data-tab='phone']",
    );
    const emailTab = document.querySelector(
      ".socials-form-type-btn[data-tab='email']",
    );
    if (!phoneTab || !emailTab) return;
    if (formTab === "phone") {
      emailTab.classList.remove("hidden");
      emailTab.click();
      const switched =
        formTab === "email" &&
        document
          .querySelector(".socials-form-group-email")
          ?.classList.contains("active");
      if (!switched) {
        restoreSocialsPhoneTab(phoneTab, emailTab);
        return;
      }
      document
        .querySelector(".socials-form-group-email")
        ?.classList.remove("hidden");
    }
    phoneTab.classList.add("hidden");
    phoneTab.classList.remove("active");
    syncFormTabsInteractivity();
  } catch {}
};

if (isPhoneInputHidden()) hideSocialsPhoneTab();
window.addEventListener("phoneInput:decided", (e) => {
  if (e.detail?.state === "hidden") hideSocialsPhoneTab();
});

const mainForm = document.querySelector(".socials-form");

function disableFormWhileSubmitting() {
  mainForm.classList.add("loading");
  mainForm.querySelector(".main-form-submit-btn").disabled = true;
}

let cid = getUrlParameter("cid");
let partner = getUrlParameter("partner");
let offer = getUrlParameter("offer");
let lang = localStorage.getItem("preferredLanguage");

if (mainForm) {
  mainForm.addEventListener("keydown", (e) => {
    const step1btn = mainForm.querySelector(".form-step-btn-1");
    const submitBtn = mainForm.querySelector("button[type='submit']");
    const formStepBtnPrev = document.querySelector(".form-step-btn-prev");

    const email = mainForm.querySelector(".email-input");
    const phone = mainForm.querySelector(".phone-input");
    const password = mainForm.querySelector(".password-input");

    let formData = {};
    formData.email = email.value;
    formData.phone = phone.value;
    formData.password = password.value;
    formData.lang = lang;

    let code = socialsIti.getSelectedCountryData().dialCode;
    let phoneNumber = phone.value.trim();

    if (code && phoneNumber) {
      let sanitizedPhoneNumber = phoneNumber.replace(/\D/g, "");
      let fullPhoneNumber = `${code}${sanitizedPhoneNumber}`;
      if (socialsIti.isValidNumber()) {
        formData.phone = fullPhoneNumber;
      }
    }

    if (e.key === "Enter") {
      e.preventDefault();
      if (formStepCount === 1) {
        if (!step1btn.disabled) {
          step1btn.click();
        }
        return;
      }
      if (formStepCount === 2) {
        if (!submitBtn.disabled) {
          if (formTab === "email") {
            disableFormWhileSubmitting();

            goToRegister(
              `https://${newDomain}/api/login?type=${formTab}&email=${encodeURIComponent(formData.email)}&password=${encodeURIComponent(formData.password)}&lang=${lang}${cid ? "&cid=" + cid : ""}${partner ? "&partner=" + partner : ""}${offer ? "&offer=" + offer : ""}` +
                getTestUserParams(),
            );
          } else if (formTab === "phone") {
            disableFormWhileSubmitting();

            goToRegister(
              `https://${newDomain}/api/login?type=${formTab}&phone=${formData.phone}&password=${encodeURIComponent(formData.password)}&lang=${lang}${cid ? "&cid=" + cid : ""}${partner ? "&partner=" + partner : ""}${offer ? "&offer=" + offer : ""}${getTestUserParams()}`,
            );
          }
        }
      }
    }
  });

  mainForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const step1btn = mainForm.querySelector(".form-step-btn-1");

    const email = mainForm.querySelector(".email-input");
    const phone = mainForm.querySelector(".phone-input");
    const password = mainForm.querySelector(".password-input");

    let formData = {};
    formData.email = email.value;
    formData.phone = phone.value;
    formData.password = password.value;
    formData.lang = lang;

    let code = socialsIti.getSelectedCountryData().dialCode;
    let phoneNumber = phone.value.trim();

    if (code && phoneNumber) {
      let sanitizedPhoneNumber = phoneNumber.replace(/\D/g, "");
      let fullPhoneNumber = `${code}${sanitizedPhoneNumber}`;
      if (socialsIti.isValidNumber()) {
        formData.phone = fullPhoneNumber;
      }
    }

    if (formStepCount === 1) {
      step1btn.click();
      return;
    }

    if (formTab === "email") {
      disableFormWhileSubmitting();

      goToRegister(
        `https://${newDomain}/api/login?type=${formTab}&email=${encodeURIComponent(formData.email)}&password=${encodeURIComponent(formData.password)}&lang=${lang}${cid ? "&cid=" + cid : ""}${partner ? "&partner=" + partner : ""}${offer ? "&offer=" + offer : ""}` +
          getTestUserParams(),
      );
    } else if (formTab === "phone") {
      disableFormWhileSubmitting();

      goToRegister(
        `https://${newDomain}/api/login?type=${formTab}&phone=${formData.phone}&password=${encodeURIComponent(formData.password)}&lang=${lang}${cid ? "&cid=" + cid : ""}${partner ? "&partner=" + partner : ""}${offer ? "&offer=" + offer : ""}${getTestUserParams()}`,
      );
    }
  });
}

window.addEventListener("pageshow", function (event) {
  if (event.persisted) {
    window.location.reload();
  }
});

const formSocialLinks = document.querySelectorAll(".socials-form-social-link");

formSocialLinks.forEach((link) => {
  if (link) {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const type = e.target.getAttribute("data-reg-type");

      // Раньше здесь язык гоняли через countryLanguagesMap как код страны
      // (lang.toUpperCase()), и это ломало 18 языков из 37: sv уезжал в es
      // («SV» — Сальвадор), ar в es (Аргентина), uk/cs/da/zh в en.
      // preferredLanguage уже хранит готовый код языка — берём его как есть.
      const lang = localStorage.getItem("preferredLanguage");

      goToRegister(
        `https://${newDomain}/api/login?type=${type}&lang=${lang}${cid ? "&cid=" + cid : ""}${partner ? "&partner=" + partner : ""}${offer ? "&offer=" + offer : ""}${getTestUserParams()}`,
      );
      console.log(
        `https://${newDomain}/api/login?type=${type}&lang=${lang}${cid ? "&cid=" + cid : ""}${partner ? "&partner=" + partner : ""}${offer ? "&offer=" + offer : ""}`,
      );
    });
  }
});

// | SOCIALS FORM ANIMATIONS

horizontalLoop(".yellow-line-1", {
  repeat: -1,
  paused: false,
  speed: 0.3,
});

gsap.set(".marquee-1", {
  left: "-40px",
  bottom: "250px",
  rotate: 12,
  transformOrigin: "center center",
});
gsap.set(".marquee-2", {
  left: "-80px",
  bottom: "230px",
  rotate: -18,
  transformOrigin: "center center",
});
gsap.set(".wallet-image", {
  left: "50%",
  top: "50%",
  xPercent: -50,
  yPercent: -50,
});

const modalTimeLine = gsap.timeline();

modalTimeLine
  .to(
    ".marquee-1",
    {
      rotate: 5,
      ease: "none",
      duration: 2,
      yoyo: true,
      repeat: -1,
    },
    "<",
  )
  .to(
    ".marquee-2",
    {
      rotate: -12,
      ease: "none",
      duration: 2,
      yoyo: true,
      repeat: -1,
    },
    "<",
  )
  .fromTo(
    ".lion-image",
    {
      y: -30,
    },
    {
      y: 10,
      ease: Power1.easeInOut,
      duration: 2,
      yoyo: true,
      repeat: -1,
    },
    "<",
  )
  .to(
    ".wallet-image",
    {
      y: -20,
      rotate: -15,
      ease: "none",
      yoyo: true,
      repeat: -1,
      duration: 2,
    },
    "<",
  );
