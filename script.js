// Превращает 2027-01-15 в 15.01.2027
function formatDate(iso) {
  const parts = iso.split("-");
  return parts[2] + "." + parts[1] + "." + parts[0];
}

// Считает, сколько дней осталось до дедлайна
function daysLeft(iso) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const deadline = new Date(iso + "T00:00:00");
  return Math.round((deadline - today) / 86400000);
}

// Делает текст с правильным окончанием: 1 день, 2 дня, 5 дней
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

const container = document.getElementById("opportunities-list");
const filtersBox = document.getElementById("filters");

// Выбранный фильтр. "Все" значит показывать всё
let currentType = "Все";

// Рисует карточки с учётом выбранного фильтра
function render() {
  container.innerHTML = "";

  // Оставляем только те, у кого дедлайн ещё не прошёл
  let list = opportunities.filter(function (item) {
    return daysLeft(item.deadline) >= 0;
  });

  // Применяем фильтр по типу
  if (currentType !== "Все") {
    list = list.filter(function (item) {
      return item.type === currentType;
    });
  }

  // Сортируем: сначала те, у кого дедлайн ближе
  list.sort(function (a, b) {
    return a.deadline.localeCompare(b.deadline);
  });

  if (list.length === 0) {
    container.innerHTML = "<p>Пока ничего нет.</p>";
    return;
  }

  list.forEach(function (item) {
    const n = daysLeft(item.deadline);
    const urgent = n <= 7 ? " urgent" : "";
    const card = document.createElement("div");
    card.className = "card";
    card.innerHTML =
      '<span class="tag">' + item.type + "</span>" +
      "<h2>" + item.title + "</h2>" +
      '<p class="deadline">Дедлайн: ' + formatDate(item.deadline) + "</p>" +
      '<p class="days-left' + urgent + '">' + daysText(n) + "</p>" +
      "<p>" + item.description + "</p>" +
      '<a href="' + item.link + '">Перейти на официальную страницу</a>';
    container.appendChild(card);
  });
}

// Рисует кнопки фильтров. Типы берутся из data.js сами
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

renderFilters();
render();