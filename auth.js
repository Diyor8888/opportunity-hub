// Подключение к Supabase для входа пользователей
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// Возвращает вошедшего пользователя или null
async function getCurrentUser() {
  const result = await supabaseClient.auth.getSession();
  return result.data.session ? result.data.session.user : null;
}

// Выход из аккаунта
async function signOut() {
  await supabaseClient.auth.signOut();
  window.location.href = "index.html";
}

// Рисует вверху страницы меню: «Войти» или «Профиль», почта и «Выйти»
async function renderNav() {
  const nav = document.getElementById("nav");
  if (!nav) return;

  const user = await getCurrentUser();
  nav.innerHTML = "";

  if (user) {
    const profileLink = document.createElement("a");
    profileLink.className = "nav-link";
    profileLink.href = "profile.html";
    profileLink.textContent = "Профиль";

    const email = document.createElement("span");
    email.className = "nav-email";
    email.textContent = user.email;

    const btn = document.createElement("button");
    btn.className = "filter-btn";
    btn.textContent = "Выйти";
    btn.onclick = signOut;

    nav.appendChild(profileLink);
    nav.appendChild(email);
    nav.appendChild(btn);
  } else {
    const link = document.createElement("a");
    link.className = "button-small";
    link.href = "login.html";
    link.textContent = "Войти";
    nav.appendChild(link);
  }
}

renderNav();