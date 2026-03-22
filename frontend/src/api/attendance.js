const API_URL = "http://127.0.0.1:8000";

export async function assignCard(targetUserId, cardUid, token) {
  const response = await fetch(`${API_URL}/attendance/assign-card`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      target_user_id: targetUserId,
      card_uid: cardUid,
      card_type: "nfc_identity",
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Kart tanımlanamadı");
  }

  return response.json();
}

export async function scanCard(cardUid, action, token) {
  const response = await fetch(`${API_URL}/attendance/scan`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      card_uid: cardUid,
      action,
      device_name: "Web Panel",
    }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Kart okutma işlemi başarısız");
  }

  return response.json();
}

export async function getMyStatus(token) {
  const response = await fetch(`${API_URL}/attendance/me/status`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Durum alınamadı");
  }

  return response.json();
}

export async function getMyLogs(token) {
  const response = await fetch(`${API_URL}/attendance/me/logs`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Loglar alınamadı");
  }

  return response.json();
}

export async function getLiveAttendance(token) {
  const response = await fetch(`${API_URL}/attendance/live`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.detail || "Canlı attendance verisi alınamadı");
  }

  return response.json();
}