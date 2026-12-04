// Режим формы: "login" (вход) или "register" (регистрация)
let mode = "login";

const title = document.getElementById("form-title");
const form = document.getElementById("auth-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const submitBtn = document.getElementById("submit-btn");
const message = document.getElementById("message");
const toggleLink = document.getElementById("toggle-link");

// Переключает форму между входом и регистрацией
function setMode(newMode) {
  mode = newMode;
  message.textContent = "";
  if (mode === "login") {
    title.textContent = "Вход";
    submitBtn.textContent = "Войти";
    toggleLink.textContent = "Нет аккаунта? Зарегистрироваться";
    passwordInput.autocomplete = "current-password";
  } else {
    title.textContent = "Регистрация";
    submitBtn.textContent = "Зарегистрироваться";
    toggleLink.textContent = "Уже есть аккаунт? Войти";
    passwordInput.autocomplete = "new-password";
  }
}

toggleLink.onclick = function (event) {
  event.preventDefault();
  setMode(mode === "login" ? "register" : "login");
};

// Переводит частые ошибки на русский
function translateError(text) {
  if (text.includes("Invalid login credentials")) return "Неверная почта или пароль.";
  if (text.includes("already registered")) return "Эта почта уже зарегистрирована. Нажми «Войти».";
  if (text.includes("at least 6")) return "Пароль должен быть не короче 6 символов.";
  if (text.includes("Email not confirmed")) return "Почта не подтверждена. Открой письмо от Supabase.";
  if (text.includes("rate limit")) return "Слишком много попыток. Подожди несколько минут.";
  if (text.includes("valid email")) return "Проверь адрес почты.";
  return "Ошибка: " + text;
}

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  message.textContent = "";

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  submitBtn.disabled = true;

  let result;
  if (mode === "login") {
    result = await supabaseClient.auth.signInWithPassword({ email: email, password: password });
  } else {
    result = await supabaseClient.auth.signUp({ email: email, password: password });
  }

  submitBtn.disabled = false;

  if (result.error) {
    message.textContent = translateError(result.error.message);
    return;
  }

  // Если вход не произошёл сразу, значит нужно подтвердить почту
  if (mode === "register" && !result.data.session) {
    message.textContent = "Мы отправили письмо. Открой его, подтверди почту и потом войди.";
    return;
  }

  window.location.href = "index.html";
});

// Кнопка «Показать / Скрыть» для пароля
const togglePasswordBtn = document.getElementById("toggle-password");

togglePasswordBtn.addEventListener("click", function () {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.textContent = isHidden ? "Скрыть" : "Показать";
});