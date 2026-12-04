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
  if (n < 0) return "Срок подачи прошёл";
  if (n === 0) return "Сегодня последний день!";
  const last = n % 10;
  const lastTwo = n % 100;
  if (last === 1 && lastTwo !== 11) return "Остался " + n + " день";
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) {
    return "Осталось " + n + " дня";
  }
  return "Осталось " + n + " дней";
}

const box = document.getElementById("details");

// Из адреса страницы берём номер: opportunity.html?id=2 даст 2
const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));

function showItem(item) {
  document.title = item.title + " | Opportunity Hub";

  const n = daysLeft(item.deadline);
  let deadlineHtml = "";
  if (n !== null) {
    const urgent = n >= 0 && n <= 7 ? " urgent" : "";
    deadlineHtml =
      '<p class="deadline">Дедлайн: ' + formatDate(item.deadline) + "</p>" +
      '<p class="days-left' + urgent + '">' + daysText(n) + "</p>";
  } else {
    deadlineHtml =
      '<p class="deadline">' + (item.deadlineNote || "Дата не объявлена") + "</p>";
  }

  box.innerHTML =
    '<span class="tag">' + item.type + "</span>" +
    "<h1>" + item.title + "</h1>" +
    deadlineHtml +
    '<table class="details-table">' +
      "<tr><td>Страна</td><td>" + (item.country || "Не указано") + "</td></tr>" +
      "<tr><td>Формат</td><td>" + (item.format || "Не указано") + "</td></tr>" +
      "<tr><td>Финансирование</td><td>" + (item.funding || "Не указано") + "</td></tr>" +
      "<tr><td>Кому подходит</td><td>" + (item.eligibility || "Не указано") + "</td></tr>" +
    "</table>" +
    "<h2>Описание</h2>" +
    "<p>" + item.description + "</p>" +
    '<a class="button" href="' + item.link + '" target="_blank">Перейти на официальную страницу</a>' +
    '<p class="meta">Перед подачей проверь дедлайн и условия на официальной странице.</p>';
}

// Загружаем данные из базы и ищем нужную запись
async function init() {
  box.innerHTML = "<p>Загрузка...</p>";

  let opportunities;
  try {
    opportunities = await loadOpportunities();
  } catch (error) {
    console.error(error);
    box.innerHTML = "<p>Не удалось загрузить данные. Обнови страницу или зайди позже.</p>";
    return;
  }

  const item = opportunities.find(function (o) {
    return o.id === id;
  });

  if (!item) {
    box.innerHTML = "<h1>Возможность не найдена</h1><p>Возможно, ссылка устарела.</p>";
    return;
  }

  showItem(item);
}

init();