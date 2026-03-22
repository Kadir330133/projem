const API = "http://127.0.0.1:8000";

function getToken() {
  return localStorage.getItem("aquamind_token");
}

async function handleResponse(res, defaultMessage) {
  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data?.detail || defaultMessage);
  }

  return data;
}

export async function createDiveLog(data) {
  const res = await fetch(`${API}/dive-logs/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(data)
  });

  return handleResponse(res, "Dive log oluşturulamadı");
}

export async function getPendingLogs() {
  const res = await fetch(`${API}/dive-logs/pending`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  return handleResponse(res, "Pending loglar alınamadı");
}

export async function approveLog(id) {
  const res = await fetch(`${API}/dive-logs/${id}/approve`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  return handleResponse(res, "Log onaylanamadı");
}