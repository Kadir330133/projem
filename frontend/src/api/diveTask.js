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

export async function createTask(data) {
  const res = await fetch(`${API}/tasks/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(data)
  });

  return handleResponse(res, "Görev oluşturulamadı");
}

export async function getMyTasks() {
  const res = await fetch(`${API}/tasks/me`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  return handleResponse(res, "Görevler alınamadı");
}

export async function getSystemTasks() {
  const res = await fetch(`${API}/tasks/system`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  return handleResponse(res, "Sistem görevleri alınamadı");
}