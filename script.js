// Превращает 2027-01-15 в 15.01.2027
function formatDate(iso) {
  const parts = iso.split("-");
  return parts[2] + "." + parts[1] + "." + parts[0];
}

// Считает дни до дедлайна. Если даты нет, возвращает null
function daysLeft(iso) {
  if (!iso) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = new Date(iso + "T00:00:00");
  return Math.round((deadline - today) / 86400000);
}

// Текст "осталось N дней" на текущем языке
function daysText(n) {
  if (n === 0) return t("today_last");
  const lang = getLang();

  if (lang === "uz") return n + " kun qoldi";

  if (lang === "en") return n === 1 ? "1 day left" : n + " days left";

  const last = n % 10;
  const lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return "Остался " + n + " день";
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return "Осталось " + n + " дня";
  }
  return "Осталось " + n + " дней";
}

// Показываем возможность, если даты нет или дедлайн ещё не прошёл
function isOpen(item) {
  const n = daysLeft(item.deadline);
  return n === null || n >= 0;
}

const container = document.getElementById("opportunities-list");
const filtersBox = document.getElementById("filters");

// Сюда загрузятся записи из базы
let opportunities = [];
// "all" - внутреннее значение для "Все", не зависит от языка
let currentType = "all";
let currentCountry = "all";

function render() {
  container.innerHTML = "";

  let list = opportunities.filter(isOpen);

  if (currentType !== "all") {
    list = list.filter(function (item) {
      return item.type === currentType;
    });
  }

  if (currentCountry !== "all") {
    list = list.filter(function (item) {
      return item.country === currentCountry;
    });
  }

  // Сначала записи с датой (ближайшие выше), потом без даты
  list.sort(function (a, b) {
    if (a.deadline && b.deadline) return a.deadline.localeCompare(b.deadline);
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });

  if (list.length === 0) {
    container.innerHTML = "<p>" + t("nothing") + "</p>";
    return;
  }

  list.forEach(function (item) {
    const n = daysLeft(item.deadline);
    const card = document.createElement("div");
    card.className = "card";

    let deadlineHtml = "";
    if (n !== null) {
      const urgent = n <= 7 ? " urgent" : "";
      deadlineHtml =
        '<p class="deadline">' + t("deadline") + ": " + formatDate(item.deadline) + "</p>" +
        '<p class="days-left' + urgent + '">' + daysText(n) + "</p>";
    } else {
      deadlineHtml =
        '<p class="deadline">' + (pick(item, "deadlineNote") || t("date_unknown")) + "</p>";
    }

    const meta = [];
    if (item.country) meta.push(t(item.country));
    if (item.format) meta.push(t(item.format));
    if (item.funding) meta.push(t("funding") + ": " + t(item.funding));
    const metaHtml = '<p class="meta">' + meta.join(" · ") + "</p>";

    const eligibilityHtml = item.eligibility
      ? '<p class="meta">' + t("eligibility") + ": " + pick(item, "eligibility") + "</p>"
      : "";

    card.innerHTML =
      '<span class="tag">' + t(item.type) + "</span>" +
      '<h2><a href="opportunity.html?id=' + item.id + '">' + item.title + "</a></h2>" +
      deadlineHtml +
      metaHtml +
      eligibilityHtml +
      "<p>" + pick(item, "description") + "</p>" +
      '<a href="opportunity.html?id=' + item.id + '">' + t("more") + "</a> &nbsp;·&nbsp; " +
      '<a href="' + item.link + '" target="_blank">' + t("official") + "</a>";
    container.appendChild(card);
  });
}

// Порядок стран в списке: сначала Узбекистан, потом Международный, дальше по алфавиту
function countryRank(country) {
  if (country === "Узбекистан") return 0;
  if (country === "Международный") return 1;
  return 2;
}

function renderFilters() {
  const types = ["all"];
  opportunities.forEach(function (item) {
    if (!types.includes(item.type)) types.push(item.type);
  });

  filtersBox.innerHTML = "";

  // Кнопки типов
  types.forEach(function (type) {
    const btn = document.createElement("button");
    btn.className = "filter-btn" + (type === currentType ? " active" : "");
    btn.textContent = t(type);
    btn.onclick = function () {
      currentType = type;
      renderFilters();
      render();
    };
    filtersBox.appendChild(btn);
  });

  // Список стран (только те, где есть открытые возможности)
  const countries = [];
  opportunities.filter(isOpen).forEach(function (item) {
    if (item.country && !countries.includes(item.country)) countries.push(item.country);
  });

  countries.sort(function (a, b) {
    const diff = countryRank(a) - countryRank(b);
    if (diff !== 0) return diff;
    return t(a).localeCompare(t(b));
  });

  if (currentCountry !== "all" && !countries.includes(currentCountry)) {
    currentCountry = "all";
  }

  const select = document.createElement("select");
  select.id = "country-select";
  select.setAttribute("aria-label", t("country"));

  const allOption = document.createElement("option");
  allOption.value = "all";
  allOption.textContent = t("country_all");
  select.appendChild(allOption);

  countries.forEach(function (country) {
    const option = document.createElement("option");
    option.value = country;
    option.textContent = t(country);
    select.appendChild(option);
  });

  select.value = currentCountry;
  select.onchange = function () {
    currentCountry = select.value;
    render();
  };
  filtersBox.appendChild(select);
}

// При смене языка рисуем фильтры и карточки заново
document.addEventListener("languagechange", function () {
  renderFilters();
  render();
});

// Загружаем данные из базы и рисуем страницу
async function init() {
  container.innerHTML = "<p>" + t("loading") + "</p>";
  try {
    opportunities = await loadOpportunities();
  } catch (error) {
    console.error(error);
    container.innerHTML = "<p>" + t("load_error") + "</p>";
    return;
  }
  renderFilters();
  render();
}

init();