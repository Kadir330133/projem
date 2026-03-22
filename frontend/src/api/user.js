import { getToken } from "../utils/storage";

const API = "http://127.0.0.1:8000";

export async function createUser(data) {
  const res = await fetch(`${API}/users/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify(data)
  });

  if (!res.ok) throw new Error("Kullanıcı oluşturulamadı");

  return res.json();
}

export async function getUsers() {
  const res = await fetch(`${API}/users/`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!res.ok) throw new Error("Kullanıcılar alınamadı");

  return res.json();
}