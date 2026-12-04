// Режим формы: "login" (вход) или "register" (регистрация)
let mode = "login";

const title = document.getElementById("form-title");
const form = document.getElementById("auth-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const submitBtn = document.getElementById("submit-btn");
const message = document.getElementById("message");
const toggleLink = document.getElementById("toggle-link");
const resendBtn = document.getElementById("resend-btn");
const togglePasswordBtn = document.getElementById("toggle-password");

// Показывает сообщение: красное (ошибка) или зелёное (всё хорошо)
function showMessage(text, ok) {
  message.textContent = text;
  message.className = ok ? "auth-message ok" : "auth-message";
}

// Переключает форму между входом и регистрацией
function setMode(newMode) {
  mode = newMode;
  showMessage("", false);
  hideResend();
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
  if (text.includes("Email not confirmed")) return "Почта не подтверждена. Открой письмо от Supabase или отправь его ещё раз.";
  if (text.includes("only request this after")) return "Подожди минуту перед повторной отправкой.";
  if (text.includes("rate limit")) return "Слишком много попыток. Подожди несколько минут.";
  if (text.includes("valid email")) return "Проверь адрес почты.";
  return "Ошибка: " + text;
}

// ---------- Повторная отправка письма ----------

let resendTimer = null;

function showResend() {
  resendBtn.style.display = "inline-block";
}

function hideResend() {
  resendBtn.style.display = "none";
  clearInterval(resendTimer);
  resendBtn.disabled = false;
  resendBtn.textContent = "Отправить письмо ещё раз";
}

// Блокирует кнопку на N секунд и показывает обратный отсчёт
function startCooldown(seconds) {
  let left = seconds;
  resendBtn.disabled = true;
  resendBtn.textContent = "Отправить ещё раз через " + left + " с";
  clearInterval(resendTimer);
  resendTimer = setInterval(function () {
    left--;
    if (left <= 0) {
      clearInterval(resendTimer);
      resendBtn.disabled = false;
      resendBtn.textContent = "Отправить письмо ещё раз";
    } else {
      resendBtn.textContent = "Отправить ещё раз через " + left + " с";
    }
  }, 1000);
}

resendBtn.addEventListener("click", async function () {
  const email = emailInput.value.trim();
  if (!email) {
    showMessage("Введи почту в поле выше.", false);
    return;
  }

  resendBtn.disabled = true;
  const result = await supabaseClient.auth.resend({ type: "signup", email: email });

  if (result.error) {
    showMessage(translateError(result.error.message), false);
    startCooldown(60);
    return;
  }

  showMessage("Письмо отправлено ещё раз. Проверь почту и папку «Спам».", true);
  startCooldown(60);
});

// ---------- Вход и регистрация ----------

form.addEventListener("submit", async function (event) {
  event.preventDefault();
  showMessage("", false);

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
    showMessage(translateError(result.error.message), false);
    // Если почта не подтверждена, предлагаем отправить письмо ещё раз
    if (result.error.message.includes("Email not confirmed")) {
      showResend();
    }
    return;
  }

  // Если вход не произошёл сразу, значит, нужно подтвердить почту
  if (mode === "register" && !result.data.session) {
    showMessage("Мы отправили письмо. Открой его, подтверди почту и потом войди. Не пришло? Проверь «Спам» или отправь ещё раз.", true);
    showResend();
    startCooldown(60);
    return;
  }

  window.location.href = "index.html";
});

// Кнопка «Показать / Скрыть» для пароля
togglePasswordBtn.addEventListener("click", function () {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePasswordBtn.textContent = isHidden ? "Скрыть" : "Показать";
});