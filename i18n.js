const translations = {
  ru: {
    title: 'Opportunity Hub',
    subtitle: 'Хакатоны, летние школы и гранты для студентов Узбекистана.',
    upcoming: 'Ближайшие возможности',
    theme_dark: '🌙 Тёмная',
    theme_light: '☀️ Светлая',
    all: 'Все',
    deadline: 'Дедлайн',
    date_unknown: 'Дата не объявлена',
    funding: 'Финансирование',
    eligibility: 'Кому подходит',
    more: 'Подробнее →',
    official: 'Официальная страница',
    nothing: 'Пока ничего нет.',
    loading: 'Загрузка...',
    load_error: 'Не удалось загрузить данные. Обнови страницу или зайди позже.',
    today_last: 'Сегодня последний день!'
  },
  uz: {
    title: 'Opportunity Hub',
    subtitle: "O'zbekiston talabalari uchun xakatonlar, yozgi maktablar va grantlar.",
    upcoming: 'Yaqin imkoniyatlar',
    theme_dark: '🌙 Qorong‘i',
    theme_light: '☀️ Yorug‘',
    all: 'Barchasi',
    deadline: 'Muddat',
    date_unknown: "Sana e'lon qilinmagan",
    funding: 'Moliyalashtirish',
    eligibility: 'Kimlar uchun',
    more: 'Batafsil →',
    official: 'Rasmiy sahifa',
    nothing: 'Hozircha hech narsa yo‘q.',
    loading: 'Yuklanmoqda...',
    load_error: "Ma'lumotlarni yuklab bo'lmadi. Sahifani yangilang yoki keyinroq kiring.",
    today_last: 'Bugun oxirgi kun!',
    'Хакатон': 'Xakaton',
    'Стипендия': 'Stipendiya',
    'Стажировка': 'Amaliyot',
    'Летняя школа': 'Yozgi maktab',
    'Грант': 'Grant',
    'Международный': 'Xalqaro',
    'Узбекистан': "O'zbekiston",
    'Онлайн': 'Onlayn',
    'Офлайн': 'Oflayn',
    'Гибрид': 'Gibrid',
    'Нет': "Yo'q",
    'Да': 'Ha'
  },
  en: {
    title: 'Opportunity Hub',
    subtitle: 'Hackathons, summer schools and grants for students in Uzbekistan.',
    upcoming: 'Upcoming opportunities',
    theme_dark: '🌙 Dark',
    theme_light: '☀️ Light',
    all: 'All',
    deadline: 'Deadline',
    date_unknown: 'Date not announced',
    funding: 'Funding',
    eligibility: 'Who can apply',
    more: 'Read more →',
    official: 'Official page',
    nothing: 'Nothing here yet.',
    loading: 'Loading...',
    load_error: "Couldn't load data. Refresh the page or try again later.",
    today_last: 'Last day today!',
    'Хакатон': 'Hackathon',
    'Стипендия': 'Scholarship',
    'Стажировка': 'Internship',
    'Летняя школа': 'Summer school',
    'Грант': 'Grant',
    'Международный': 'International',
    'Узбекистан': 'Uzbekistan',
    'Онлайн': 'Online',
    'Офлайн': 'Offline',
    'Гибрид': 'Hybrid',
    'Нет': 'No',
    'Да': 'Yes'
  }
};

function getLang() {
  return localStorage.getItem('lang') || 'ru';
}

function t(key) {
  const lang = getLang();
  return (translations[lang] && translations[lang][key]) || translations.ru[key] || key;
}

// Берёт текст записи на текущем языке: description -> description_uz / description_en.
// Если перевода нет, возвращает русский.
function pick(item, field) {
  const lang = getLang();
  if (lang !== 'ru' && item[field + '_' + lang]) {
    return item[field + '_' + lang];
  }
  return item[field];
}

function applyTranslations() {
  document.documentElement.lang = getLang();
  document.querySelectorAll('[data-i18n]').forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
}

function setLang(lang) {
  localStorage.setItem('lang', lang);
  applyTranslations();
  document.dispatchEvent(new Event('languagechange'));
}

document.addEventListener('DOMContentLoaded', () => {
  applyTranslations();
  const select = document.getElementById('lang-select');
  if (select) {
    select.value = getLang();
    select.addEventListener('change', () => setLang(select.value));
  }
});