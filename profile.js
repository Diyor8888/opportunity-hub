// Варианты ответов. Чтобы добавить новый навык, допиши его в список
const COURSES = ["1 курс", "2 курс", "3 курс", "4 курс", "Магистратура", "Выпускник"];

const SKILLS = [
  "Python", "JavaScript", "Веб-фронтенд", "Бэкенд", "ИИ и машинное обучение",
  "Мобильные приложения", "Дизайн UI/UX", "Анализ данных",
  "Презентации и питч", "Продукт и менеджмент", "Английский язык"
];

const INTERESTS = ["Хакатоны", "Летние школы", "Гранты и стипендии", "Стажировки", "Стартапы"];

const LOOKING_FOR = [
  "Ищу команду",
  "Ищу возможности",
  "Ищу команду и возможности",
  "Пока присматриваюсь"
];

const loadingEl = document.getElementById("loading");
const form = document.getElementById("profile-form");
const message = document.getElementById("message");
const saveBtn = document.getElementById("save-btn");

// Красное сообщение (ошибка) или зелёное (успех)
function showMessage(text, ok) {
  message.textContent = text;
  message.className = ok ? "auth-message ok" : "auth-message";
}

// Заполняет выпадающий список
function fillSelect(id, options, selected) {
  const select = document.getElementById(id);
  select.innerHTML = "";
  options.forEach(function (option) {
    const el = document.createElement("option");
    el.value = option;
    el.textContent = option;
    if (option === selected) el.selected = true;
    select.appendChild(el);
  });
}

// Рисует набор галочек. Выбранные отмечаются сразу
function fillChecks(id, options, selected) {
  const box = document.getElementById(id);
  box.innerHTML = "";
  options.forEach(function (option) {
    const label = document.createElement("label");
    label.className = "check-item";

    const input = document.createElement("input");
    input.type = "checkbox";
    input.value = option;
    input.checked = selected.includes(option);

    label.appendChild(input);
    label.appendChild(document.createTextNode(option));
    box.appendChild(label);
  });
}

// Возвращает список отмеченных галочек
function getChecked(id) {
  const inputs = document.querySelectorAll("#" + id + " input:checked");
  return Array.from(inputs).map(function (input) {
    return input.value;
  });
}

// Приводит Telegram к виду username (убирает @ и ссылку)
function cleanTelegram(value) {
  return value.trim().replace(/^https?:\/\/t\.me\//i, "").replace(/^@/, "");
}

async function init() {
  const user = await getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  // Загружаем свой профиль, если он уже есть
  const result = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  if (result.error) {
    console.error(result.error);
    loadingEl.textContent = "Не удалось загрузить профиль. Обнови страницу.";
    return;
  }

  const p = result.data || {};

  document.getElementById("full-name").value = p.full_name || "";
  fillSelect("course", COURSES, p.course);
  document.getElementById("major").value = p.major || "";
  fillChecks("skills", SKILLS, p.skills || []);
  fillChecks("interests", INTERESTS, p.interests || []);
  fillSelect("looking-for", LOOKING_FOR, p.looking_for);
  document.getElementById("telegram").value = p.telegram || "";
  document.getElementById("bio").value = p.bio || "";
  document.getElementById("is-public").checked = p.is_public !== false;

  loadingEl.style.display = "none";
  form.style.display = "block";

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    showMessage("", false);

    const telegram = cleanTelegram(document.getElementById("telegram").value);
    if (telegram && !/^[A-Za-z0-9_]{5,32}$/.test(telegram)) {
      showMessage("Telegram: от 5 до 32 символов, только латинские буквы, цифры и _.", false);
      return;
    }

    const row = {
      id: user.id,
      full_name: document.getElementById("full-name").value.trim(),
      course: document.getElementById("course").value,
      major: document.getElementById("major").value.trim() || null,
      skills: getChecked("skills"),
      interests: getChecked("interests"),
      looking_for: document.getElementById("looking-for").value,
      telegram: telegram || null,
      bio: document.getElementById("bio").value.trim() || null,
      is_public: document.getElementById("is-public").checked,
      updated_at: new Date().toISOString()
    };

    saveBtn.disabled = true;
    const saveResult = await supabaseClient.from("profiles").upsert(row);
    saveBtn.disabled = false;

    if (saveResult.error) {
      console.error(saveResult.error);
      if (saveResult.error.code === "42501") {
        showMessage("Нет доступа к таблице profiles. Проверь SQL из Дня 11.", false);
      } else {
        showMessage("Не удалось сохранить: " + saveResult.error.message, false);
      }
      return;
    }

    document.getElementById("telegram").value = telegram;
    showMessage("Профиль сохранён.", true);
  });
}

init();