// Загружает возможности из Supabase и приводит поля к тому виду,
// в котором с ними работают script.js и opportunity.js
async function loadOpportunities() {
  const response = await fetch(
    SUPABASE_URL + "/rest/v1/opportunities?select=*&order=id",
    { headers: { apikey: SUPABASE_KEY } }
  );

  if (!response.ok) {
    throw new Error("Ошибка загрузки: " + response.status);
  }

  const rows = await response.json();

  return rows.map(function (row) {
    return {
      id: row.id,
      title: row.title,
      type: row.type,
      country: row.country,
      format: row.format,
      funding: row.funding,
      eligibility: row.eligibility,
      deadline: row.deadline,
      deadlineNote: row.deadline_note,
      description: row.description,
      link: row.link
    };
  });
}