// Превращает 2027-01-15 в 15.01.2027
function formatDate(iso) {
  const parts = iso.split("-");
  return parts[2] + "." + parts[1] + "." + parts[0];
}

// Находим на странице место, куда будем класть карточки
const container = document.getElementById("opportunities-list");

// Сортируем: сначала те, у кого дедлайн ближе
opportunities.sort(function (a, b) {
  return a.deadline.localeCompare(b.deadline);
});

// Для каждой возможности создаём карточку
opportunities.forEach(function (item) {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML =
    '<span class="tag">' + item.type + "</span>" +
    "<h2>" + item.title + "</h2>" +
    '<p class="deadline">Дедлайн: ' + formatDate(item.deadline) + "</p>" +
    "<p>" + item.description + "</p>" +
    '<a href="' + item.link + '">Перейти на официальную страницу</a>';
  container.appendChild(card);
});