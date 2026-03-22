import { getToken } from "../utils/storage";

const API = "http://127.0.0.1:8000";

export async function getCompanies() {
  const res = await fetch(`${API}/companies/`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!res.ok) {
    throw new Error("Firmalar alınamadı");
  }

  return res.json();
}

export async function createCompany(name) {
  const res = await fetch(`${API}/companies/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify({ name })
  });

  if (!res.ok) {
    throw new Error("Firma oluşturulamadı");
  }

  return res.json();
}

export async function updateCompanyStatus(companyId, isActive) {
  const res = await fetch(`${API}/companies/${companyId}/status`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify({ is_active: isActive })
  });

  if (!res.ok) {
    throw new Error("Firma durumu güncellenemedi");
  }

  return res.json();
}