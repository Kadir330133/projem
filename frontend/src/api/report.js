const API_URL = "http://127.0.0.1:8000";

export async function downloadMonthlyReport(month, year, token) {
  const response = await fetch(`${API_URL}/reports/monthly-attendance-excel`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      month,
      year,
    }),
  });

  if (!response.ok) {
    throw new Error("Rapor indirilemedi");
  }

  return response.blob();
}