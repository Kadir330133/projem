import { getToken } from "../utils/storage";

const API = "http://127.0.0.1:8000";

export async function getAllModules() {
  const res = await fetch(`${API}/company-modules/modules`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!res.ok) {
    throw new Error("Modüller alınamadı");
  }

  return res.json();
}

export async function getCompanyModules(companyId) {
  const res = await fetch(`${API}/company-modules/${companyId}`, {
    headers: {
      Authorization: `Bearer ${getToken()}`
    }
  });

  if (!res.ok) {
    throw new Error("Firma modülleri alınamadı");
  }

  return res.json();
}

export async function assignCompanyModule(companyId, moduleKey) {
  const res = await fetch(`${API}/company-modules/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify({
      company_id: companyId,
      module_key: moduleKey
    })
  });

  if (!res.ok) {
    throw new Error("Modül firmaya atanamadı");
  }

  return res.json();
}

export async function toggleCompanyModule(companyId, moduleKey, isEnabled) {
  const res = await fetch(`${API}/company-modules/${companyId}/${moduleKey}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${getToken()}`
    },
    body: JSON.stringify({
      is_enabled: isEnabled
    })
  });

  if (!res.ok) {
    throw new Error("Modül durumu güncellenemedi");
  }

  return res.json();
}