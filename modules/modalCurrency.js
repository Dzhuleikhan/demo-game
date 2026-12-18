import { geoData } from "./geoLocation";
import { countryCurrencyData } from "../public/data";

const CDN = "https://3344112-img.b-cdn.net";

export function getCountryCurrencyABBR(inputCountry) {
  for (const data of countryCurrencyData) {
    if (data.countries.includes(inputCountry)) {
      return data.countryCurrency;
    }
  }
  return "USD"; // or some default value if country is not found
}

function getCountryCurrencyFullName(inputCountry) {
  for (const data of countryCurrencyData) {
    if (data.countries.includes(inputCountry)) {
      return data.countryCurrencyFullName;
    }
  }
  return "US Dollar"; // or some default value if country is not found
}

function getCountryCurrencyIcon(inputCountry) {
  for (const data of countryCurrencyData) {
    if (data.countries.includes(inputCountry)) {
      return data.countryCurrencyIcon;
    }
  }
  return CDN + "/currency_icons/USD.svg"; // or some default value if country is not found
}

// Названия валют в данных и в разметке — английские. Для языков из этого словаря
// показываем перевод, для остальных названия не трогаем.
const CURRENCY_NAMES = {
  is: {
    ARS: "Argentínskur pesi",
    AUD: "Ástralskur dalur",
    AZN: "Aserskt manat",
    BDT: "Bangladessk taka",
    BRL: "Brasilískt ríal",
    CAD: "Kanadadalur",
    CHF: "Svissneskur franki",
    CLP: "Síleskur pesi",
    COP: "Kólumbískur pesi",
    CZK: "Tékknesk króna",
    DKK: "Dönsk króna",
    EUR: "Evra",
    GHS: "Ganverskur sedi",
    HUF: "Ungversk fórinta",
    IDR: "Indónesísk rúpía",
    INR: "Indversk rúpía",
    ISK: "Íslensk króna",
    KES: "Kenískur skildingur",
    KGS: "Kirgiskt som",
    KZT: "Kasakst tengi",
    MXN: "Mexíkóskur pesi",
    NGN: "Nígerísk næra",
    NOK: "Norsk króna",
    NZD: "Nýsjálenskur dalur",
    PLN: "Pólskt slot",
    RON: "Rúmenskt lei",
    RUB: "Rússnesk rúbla",
    SLL: "Síerraleónsk ljóna",
    THB: "Taílenskt bat",
    TRY: "Tyrknesk líra",
    TZS: "Tansanískur skildingur",
    UAH: "Úkraínsk hrinja",
    UGX: "Úgandskur skildingur",
    USD: "Bandaríkjadalur",
    UZS: "Úsbekskt súm",
    XAF: "Miðafrískur franki",
    XOF: "Vesturafrískur franki",
    ZAR: "Suðurafrískt rand",
    ZMW: "Sambísk kvaka",
  },
};

// Вызывается из modalLanguage, когда выбран язык модалки. Меняет только подпись:
// код валюты и значение input остаются прежними.
export function localizeCurrencyNames(lang) {
  try {
    const names = CURRENCY_NAMES[lang];
    if (!names) return;

    document.querySelectorAll(".form-currency").forEach((cur) => {
      const mainName =
        names[cur.querySelector("input").value.trim().toUpperCase()];
      if (mainName) {
        cur.querySelector(".main-currency-name").textContent = mainName;
      }

      cur.querySelectorAll(".form-currency-dropdown li").forEach((item) => {
        const abbr = item.querySelector(".currency-item-abbr").textContent;
        const itemName = names[abbr.trim().toUpperCase()];
        if (itemName) {
          item.querySelector(".currency-item-name").textContent = itemName;
        }
      });
    });
  } catch (error) {
    console.error("Error localizing currency names:", error);
  }
}

function setCurrency(abbr, name, icon) {
  const formCurrency = document.querySelectorAll(".form-currency");
  formCurrency.forEach((cur) => {
    let input = cur.querySelector("input");
    let currencyName = cur.querySelector(".main-currency-name");
    let currencyIcon = cur.querySelector(".main-currency-icon");
    input.value = abbr;
    currencyName.textContent = name;
    currencyIcon.src = icon;

    const currencyListItem = cur.querySelectorAll(
      ".form-currency-dropdown ul li",
    );

    currencyListItem.forEach((item) => {
      const itemAbbr = item.querySelector(".currency-item-abbr").textContent;
      if (itemAbbr.includes(abbr)) {
        item.classList.add("active");
      }
    });
  });
}

async function settingModalCurrency() {
  try {
    let locationData = geoData;
    let countryInput = locationData.countryCode;

    const excludedCountries = ["RU", "MX", "CL", "CO", "TH", "ID"];

    if (excludedCountries.includes(countryInput)) {
      countryInput = "US";
    }

    const currencyAbbr = getCountryCurrencyABBR(countryInput);
    const currencyFullName = getCountryCurrencyFullName(countryInput);
    const currencyIcon = getCountryCurrencyIcon(countryInput);

    const currencyData = {
      abbr: currencyAbbr,
      name: currencyFullName,
      icon: currencyIcon,
    };

    // Save to local storage
    localStorage.setItem("currencyData", JSON.stringify(currencyData));

    setCurrency(currencyAbbr, currencyFullName, currencyIcon);
  } catch (error) {
    console.error("Error fetching location data:", error);
  }
}

settingModalCurrency();

/**
 *  Currency dropdownxw
 */
export const settingBonusOnCurrencyChange = (
  currencyDataArray,
  targetCurrency,
) => {
  const matchedObject = currencyDataArray.find(
    (item) => item.countryCurrency === targetCurrency.abbr,
  );
  const amount = matchedObject ? matchedObject.amount : null;
  const symbol = matchedObject ? matchedObject.countryCurrencySymbol : null;
  const spins = matchedObject ? matchedObject.spins : null;

  document.querySelectorAll(".bonus-value").forEach((el) => {
    el.innerHTML = amount;
  });
  document.querySelectorAll(".bonus-currency").forEach((el) => {
    el.innerHTML = symbol;
  });
  document.querySelectorAll(".bonus-spins").forEach((el) => {
    el.innerHTML = spins;
  });
};

const formCurrency = document.querySelectorAll(".form-currency");

formCurrency.forEach((cur) => {
  if (cur) {
    const currencyDropdownBtn = cur.querySelector(".form-currency-btn");
    const currencyDropdownList = cur.querySelector(".form-currency-dropdown");

    function hideDropdown() {
      currencyDropdownBtn.classList.remove("active");
      currencyDropdownList.classList.remove("active");
    }

    // Модалка стоит с overflow: hidden, а список раскрывается вниз с фиксированной
    // max-height: 225px из style.css. На невысоких экранах (Android, где адресная
    // строка съедает часть вьюпорта) свободного места под кнопкой столько нет, и
    // список обрезало нижним краем модалки. Поэтому перед показом подгоняем его
    // под реально доступную высоту, а если снизу теснее, чем сверху, —
    // раскрываем вверх.
    const DROPDOWN_MAX_HEIGHT = 225; // синхронно с .form-currency-dropdown в style.css
    const DROPDOWN_GAP = 8; // чтобы список не упирался в край модалки
    // Ниже этого раскрываться вниз уже бессмысленно — влезает меньше трёх строк
    // (строка списка ≈ 48px). Порог держим низким намеренно: на десктопе под
    // кнопкой ровно 217px, и без него список без нужды прыгал бы вверх.
    const DROPDOWN_MIN_USEFUL = 160;

    const fitDropdown = () => {
      const clipper =
        currencyDropdownList.closest(".modal-content") ||
        document.documentElement;
      const clipRect = clipper.getBoundingClientRect();
      const btnRect = currencyDropdownBtn.getBoundingClientRect();

      // Обрезать может и модалка (overflow: hidden), и сам вьюпорт, если модалка
      // выше экрана и скроллится оверлеем, — берём то, что ближе.
      const bottomLimit = Math.min(clipRect.bottom, window.innerHeight);
      const topLimit = Math.max(clipRect.top, 0);

      const spaceBelow = bottomLimit - btnRect.bottom - DROPDOWN_GAP;
      const spaceAbove = btnRect.top - topLimit - DROPDOWN_GAP;
      // Обрезание снимает уже сам max-height, поэтому вверх уходим только когда
      // снизу совсем тесно, а сверху заметно просторнее.
      const openUp = spaceBelow < DROPDOWN_MIN_USEFUL && spaceAbove > spaceBelow;

      currencyDropdownList.classList.toggle("drop-up", openUp);
      currencyDropdownList.style.maxHeight = `${Math.max(
        0,
        Math.min(DROPDOWN_MAX_HEIGHT, openUp ? spaceAbove : spaceBelow),
      )}px`;
    };

    currencyDropdownBtn.addEventListener("click", () => {
      // Считаем ДО показа, иначе список успевает мигнуть в неверном месте.
      if (!currencyDropdownList.classList.contains("active")) fitDropdown();
      currencyDropdownBtn.classList.toggle("active");
      currencyDropdownList.classList.toggle("active");
    });

    // Поворот экрана и всплывающая клавиатура меняют высоту вьюпорта — если
    // список в этот момент открыт, пересчитываем.
    window.addEventListener("resize", () => {
      if (currencyDropdownList.classList.contains("active")) fitDropdown();
    });

    const currencyListItems = currencyDropdownList.querySelectorAll("li");

    currencyListItems.forEach((item) => {
      item.addEventListener("click", () => {
        currencyListItems.forEach((el) => {
          el.classList.remove("active");
        });
        item.classList.add("active");
        hideDropdown();

        // Taking currency value from item
        let curIcon = item.querySelector(".currency-item-icon").src;
        let curName = item.querySelector(".currency-item-name").textContent;
        let curAbbr = item.querySelector(".currency-item-abbr").textContent;

        // Update all currency inputs on the page
        setCurrency(curAbbr, curName, curIcon);

        // Update local storage
        const currencyData = {
          abbr: curAbbr,
          name: curName,
          icon: curIcon,
        };
        localStorage.setItem("currencyData", JSON.stringify(currencyData));

        settingBonusOnCurrencyChange(countryCurrencyData, currencyData);
      });
    });

    document.addEventListener("click", (event) => {
      if (!cur.contains(event.target)) {
        hideDropdown();
      }
    });
  }
});

export const checkTir1CurrencyMatch = (currency, bonus) => {
  const exceptCurrencies = [
    "RON",
    "DKK",
    "HUF",
    "CZK",
    "CHF",
    "PLN",
    "CAD",
    "USD",
    "EUR",
  ];
  if (exceptCurrencies.includes(currency) && bonus === "welcome-bonus-1") {
    bonus = bonus + "-alt";
  } else {
    bonus = bonus;
  }
  return bonus;
};
