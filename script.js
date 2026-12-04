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

// Текст с правильным окончанием: 1 день, 2 дня, 5 дней
function daysText(n) {
  if (n === 0) return "Сегодня последний день!";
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
let currentType = "Все";

function render() {
  container.innerHTML = "";

  let list = opportunities.filter(isOpen);

  if (currentType !== "Все") {
    list = list.filter(function (item) {
      return item.type === currentType;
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
    container.innerHTML = "<p>Пока ничего нет.</p>";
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
        '<p class="deadline">Дедлайн: ' + formatDate(item.deadline) + "</p>" +
        '<p class="days-left' + urgent + '">' + daysText(n) + "</p>";
    } else {
      deadlineHtml =
        '<p class="deadline">' + (item.deadlineNote || "Дата не объявлена") + "</p>";
    }

    const meta = [];
    if (item.country) meta.push(item.country);
    if (item.format) meta.push(item.format);
    if (item.funding) meta.push("Финансирование: " + item.funding);
    const metaHtml = '<p class="meta">' + meta.join(" · ") + "</p>";

    const eligibilityHtml = item.eligibility
      ? '<p class="meta">Кому подходит: ' + item.eligibility + "</p>"
      : "";

    card.innerHTML =
      '<span class="tag">' + item.type + "</span>" +
      '<h2><a href="opportunity.html?id=' + item.id + '">' + item.title + "</a></h2>" +
      deadlineHtml +
      metaHtml +
      eligibilityHtml +
      "<p>" + item.description + "</p>" +
      '<a href="opportunity.html?id=' + item.id + '">Подробнее →</a> &nbsp;·&nbsp; ' +
      '<a href="' + item.link + '" target="_blank">Официальная страница</a>';
    container.appendChild(card);
  });
}

function renderFilters() {
  const types = ["Все"];
  opportunities.forEach(function (item) {
    if (!types.includes(item.type)) types.push(item.type);
  });

  filtersBox.innerHTML = "";
  types.forEach(function (type) {
    const btn = document.createElement("button");
    btn.className = "filter-btn" + (type === currentType ? " active" : "");
    btn.textContent = type;
    btn.onclick = function () {
      currentType = type;
      renderFilters();
      render();
    };
    filtersBox.appendChild(btn);
  });
}

// Загружаем данные из базы и рисуем страницу
async function init() {
  container.innerHTML = "<p>Загрузка...</p>";
  try {
    opportunities = await loadOpportunities();
  } catch (error) {
    console.error(error);
    container.innerHTML = "<p>Не удалось загрузить данные. Обнови страницу или зайди позже.</p>";
    return;
  }
  renderFilters();
  render();
}

init();