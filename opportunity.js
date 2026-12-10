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
  if (n < 0) return t("expired");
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

const box = document.getElementById("details");

// Из адреса страницы берём номер: opportunity.html?id=2 даст 2
const params = new URLSearchParams(window.location.search);
const id = Number(params.get("id"));

// Запись, которая сейчас показана (нужна, чтобы перерисовать при смене языка)
let currentItem = null;

function showItem(item) {
  document.title = item.title + " | Opportunity Hub";

  const n = daysLeft(item.deadline);
  let deadlineHtml = "";
  if (n !== null) {
    const urgent = n >= 0 && n <= 7 ? " urgent" : "";
    deadlineHtml =
      '<p class="deadline">' + t("deadline") + ": " + formatDate(item.deadline) + "</p>" +
      '<p class="days-left' + urgent + '">' + daysText(n) + "</p>";
  } else {
    deadlineHtml =
      '<p class="deadline">' + (pick(item, "deadlineNote") || t("date_unknown")) + "</p>";
  }

  const notSpecified = t("not_specified");

  box.innerHTML =
    '<span class="tag">' + t(item.type) + "</span>" +
    "<h1>" + item.title + "</h1>" +
    deadlineHtml +
    '<table class="details-table">' +
      "<tr><td>" + t("country") + "</td><td>" + (item.country ? t(item.country) : notSpecified) + "</td></tr>" +
      "<tr><td>" + t("format") + "</td><td>" + (item.format ? t(item.format) : notSpecified) + "</td></tr>" +
      "<tr><td>" + t("funding") + "</td><td>" + (item.funding ? t(item.funding) : notSpecified) + "</td></tr>" +
      "<tr><td>" + t("eligibility") + "</td><td>" + (pick(item, "eligibility") || notSpecified) + "</td></tr>" +
    "</table>" +
    "<h2>" + t("description_h") + "</h2>" +
    "<p>" + pick(item, "description") + "</p>" +
    '<a class="button" href="' + item.link + '" target="_blank">' + t("go_official") + "</a>" +
    '<p class="meta">' + t("check_note") + "</p>";
}

// При смене языка перерисовываем страницу
document.addEventListener("languagechange", function () {
  if (currentItem) showItem(currentItem);
});

// Загружаем данные из базы и ищем нужную запись
async function init() {
  box.innerHTML = "<p>" + t("loading") + "</p>";

  let opportunities;
  try {
    opportunities = await loadOpportunities();
  } catch (error) {
    console.error(error);
    box.innerHTML = "<p>" + t("load_error") + "</p>";
    return;
  }

  const item = opportunities.find(function (o) {
    return o.id === id;
  });

  if (!item) {
    box.innerHTML = "<h1>" + t("not_found") + "</h1><p>" + t("not_found_hint") + "</p>";
    return;
  }

  currentItem = item;
  showItem(item);
}

init();