import { useEffect, useMemo, useState } from "react";
import { createUser, getUsers } from "../api/user";
import { getCompanies } from "../api/company";

function UserManagementPage({ user }) {
  const [users, setUsers] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingCompanies, setLoadingCompanies] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "",
    company_id: ""
  });

  const [allowedRoles, setAllowedRoles] = useState([]);

  const ROLE_MAP = {
    super_admin: ["company_owner", "city_manager", "system_manager", "engineer", "diver"],
    company_owner: ["city_manager"],
    city_manager: ["system_manager"],
    system_manager: ["engineer", "diver"],
    engineer: [],
    diver: [],
    viewer: []
  };

  useEffect(() => {
    if (user?.role) {
      setAllowedRoles(ROLE_MAP[user.role] || []);
    } else {
      setAllowedRoles([]);
    }

    load();
    loadCompanies();
  }, [user]);

  async function load() {
    try {
      setLoading(true);
      const data = await getUsers();

      if (Array.isArray(data)) {
        setUsers(data);
      } else {
        setUsers([]);
      }
    } catch (e) {
      console.error("User fetch error:", e);
      setUsers([]);
    } finally {
      setLoading(false);
    }
  }

  async function loadCompanies() {
    if (user?.role !== "super_admin") {
      setCompanies([]);
      return;
    }

    try {
      setLoadingCompanies(true);
      const data = await getCompanies();
      setCompanies(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Company fetch error:", e);
      setCompanies([]);
    } finally {
      setLoadingCompanies(false);
    }
  }

  async function handleCreate() {
    try {
      if (!form.full_name || !form.email || !form.password || !form.role) {
        alert("Tüm alanları doldur");
        return;
      }

      if (user?.role === "super_admin" && !form.company_id) {
        alert("Firma seçmelisin");
        return;
      }

      const payload = {
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role
      };

      if (user?.role === "super_admin") {
        payload.company_id = Number(form.company_id);
      }

      await createUser(payload);

      alert("Kullanıcı oluşturuldu");

      setForm({
        full_name: "",
        email: "",
        password: "",
        role: "",
        company_id: ""
      });

      load();
    } catch (e) {
      console.error("Create error:", e);
      alert("Yetki yok veya hata oluştu");
    }
  }

  function getRoleLabel(role) {
    if (!role || typeof role !== "string") {
      return "-";
    }

    return role
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  }

  function normalizeUserRow(row, index) {
    if (!row) {
      return {
        id: `empty-${index}`,
        full_name: "-",
        email: "-",
        role: "-",
        is_active: false
      };
    }

    if (Array.isArray(row)) {
      return {
        id: row[0] ?? `row-${index}`,
        full_name: row[1] ?? "-",
        email: row[2] ?? "-",
        role: row[3] ?? "-",
        is_active: Boolean(row[4])
      };
    }

    return {
      id: row.id ?? `row-${index}`,
      full_name: row.full_name ?? row.name ?? "-",
      email: row.email ?? "-",
      role: row.role ?? "-",
      is_active: Boolean(row.is_active)
    };
  }

  const normalizedUsers = Array.isArray(users)
    ? users.map((u, index) => normalizeUserRow(u, index))
    : [];

  const selectedCompanyName = useMemo(() => {
    if (!form.company_id) return "-";
    const found = companies.find((c) => String(c.id) === String(form.company_id));
    return found?.name || "-";
  }, [companies, form.company_id]);

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>👥 Personel Yönetimi</h2>

      <div style={styles.infoBox}>
        <div style={styles.infoItem}>
          <strong>Rol:</strong> {user?.role || "-"}
        </div>
        <div style={styles.infoItem}>
          <strong>Firma:</strong> {user?.company_id ?? "-"}
        </div>
        <div style={styles.infoItem}>
          <strong>Şehir:</strong> {user?.city_id ?? "-"}
        </div>
        <div style={styles.infoItem}>
          <strong>Sistem:</strong> {user?.system_id ?? "-"}
        </div>
      </div>

      <div style={styles.formBox}>
        <input
          style={styles.input}
          placeholder="Ad Soyad"
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
        />

        <input
          style={styles.input}
          placeholder="Email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />

        <input
          style={styles.input}
          type="password"
          placeholder="Şifre"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />

        <select
          style={styles.select}
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="">Rol seç</option>
          {allowedRoles.map((r) => (
            <option key={r} value={r}>
              {getRoleLabel(r)}
            </option>
          ))}
        </select>

        {user?.role === "super_admin" && (
          <select
            style={styles.select}
            value={form.company_id}
            onChange={(e) => setForm({ ...form, company_id: e.target.value })}
            disabled={loadingCompanies}
          >
            <option value="">Firma seç</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name} {company.is_active === false ? "(Pasif)" : ""}
              </option>
            ))}
          </select>
        )}

        <button style={styles.button} onClick={handleCreate}>
          Kullanıcı Ekle
        </button>
      </div>

      {user?.role === "super_admin" && (
        <div style={styles.scopePreview}>
          <strong>Seçili Firma:</strong> {selectedCompanyName}
        </div>
      )}

      <div style={styles.tableBox}>
        {loading && <p>Yükleniyor...</p>}

        {!loading && normalizedUsers.length === 0 && (
          <p>Kayıtlı kullanıcı yok</p>
        )}

        {!loading && normalizedUsers.length > 0 && (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Ad Soyad</th>
                <th style={styles.th}>Email</th>
                <th style={styles.th}>Rol</th>
                <th style={styles.th}>Durum</th>
              </tr>
            </thead>
            <tbody>
              {normalizedUsers.map((u) => (
                <tr key={u.id}>
                  <td style={styles.td}>{u.full_name}</td>
                  <td style={styles.td}>{u.email}</td>
                  <td style={styles.td}>{getRoleLabel(u.role)}</td>
                  <td style={styles.td}>
                    <span
                      style={{
                        ...styles.badge,
                        backgroundColor: u.is_active ? "#dcfce7" : "#fee2e2",
                        color: u.is_active ? "#166534" : "#991b1b"
                      }}
                    >
                      {u.is_active ? "Aktif" : "Pasif"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    background: "#ffffff",
    padding: "24px",
    borderRadius: "14px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
  },
  title: {
    marginBottom: "20px"
  },
  infoBox: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginBottom: "20px",
    padding: "14px",
    background: "#f3f4f6",
    borderRadius: "10px"
  },
  infoItem: {
    minWidth: "180px"
  },
  formBox: {
    display: "flex",
    flexWrap: "wrap",
    gap: "10px",
    marginBottom: "14px"
  },
  scopePreview: {
    marginBottom: "18px",
    padding: "12px 14px",
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    borderRadius: "10px"
  },
  input: {
    minWidth: "200px",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db"
  },
  select: {
    minWidth: "180px",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db"
  },
  button: {
    padding: "10px 16px",
    borderRadius: "8px",
    border: "none",
    background: "#0f172a",
    color: "#ffffff",
    cursor: "pointer"
  },
  tableBox: {
    overflowX: "auto"
  },
  table: {
    width: "100%",
    borderCollapse: "collapse"
  },
  th: {
    textAlign: "left",
    padding: "12px",
    borderBottom: "1px solid #e5e7eb",
    background: "#f9fafb"
  },
  td: {
    padding: "12px",
    borderBottom: "1px solid #e5e7eb"
  },
  badge: {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600"
  }
};

export default UserManagementPage;