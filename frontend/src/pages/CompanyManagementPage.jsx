import { useEffect, useMemo, useState } from "react";
import { getCompanies, createCompany, updateCompanyStatus } from "../api/company";
import {
  getAllModules,
  getCompanyModules,
  assignCompanyModule,
  toggleCompanyModule
} from "../api/companyModules";

function CompanyManagementPage({ user }) {
  const [companies, setCompanies] = useState([]);
  const [modules, setModules] = useState([]);
  const [selectedCompanyId, setSelectedCompanyId] = useState("");
  const [companyModules, setCompanyModules] = useState([]);

  const [newCompanyName, setNewCompanyName] = useState("");
  const [creatingCompany, setCreatingCompany] = useState(false);
  const [updatingCompanyStatus, setUpdatingCompanyStatus] = useState(false);

  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [loadingModules, setLoadingModules] = useState(false);
  const [loadingCompanyModules, setLoadingCompanyModules] = useState(false);
  const [savingKey, setSavingKey] = useState("");
  const [error, setError] = useState("");

  const isSuperAdmin = user?.role === "super_admin";

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedCompanyId) {
      loadCompanyModules(selectedCompanyId);
    } else {
      setCompanyModules([]);
    }
  }, [selectedCompanyId]);

  async function loadInitialData() {
    setError("");
    await Promise.all([loadCompanies(), loadModules()]);
  }

  async function loadCompanies() {
    try {
      setLoadingCompanies(true);
      const data = await getCompanies();
      const safeData = Array.isArray(data) ? data : [];
      setCompanies(safeData);

      if (safeData.length > 0) {
        const stillExists = safeData.some(
          (company) => String(company.id) === String(selectedCompanyId)
        );

        if (!selectedCompanyId || !stillExists) {
          setSelectedCompanyId(String(safeData[0].id));
        }
      } else {
        setSelectedCompanyId("");
      }
    } catch (e) {
      console.error("Companies load error:", e);
      setError("Firma listesi alınamadı.");
      setCompanies([]);
    } finally {
      setLoadingCompanies(false);
    }
  }

  async function loadModules() {
    try {
      setLoadingModules(true);
      const data = await getAllModules();
      setModules(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Modules load error:", e);
      setError("Modül listesi alınamadı.");
      setModules([]);
    } finally {
      setLoadingModules(false);
    }
  }

  async function loadCompanyModules(companyId) {
    try {
      setLoadingCompanyModules(true);
      const data = await getCompanyModules(companyId);
      setCompanyModules(Array.isArray(data) ? data : []);
    } catch (e) {
      console.error("Company modules load error:", e);
      setCompanyModules([]);
    } finally {
      setLoadingCompanyModules(false);
    }
  }

  const selectedCompany = useMemo(() => {
    return companies.find((company) => String(company.id) === String(selectedCompanyId)) || null;
  }, [companies, selectedCompanyId]);

  const companyModuleMap = useMemo(() => {
    const map = {};
    for (const item of companyModules) {
      if (item?.module_key) {
        map[item.module_key] = item;
      }
    }
    return map;
  }, [companyModules]);

  async function handleCreateCompany() {
    const name = newCompanyName.trim();

    if (!name) {
      alert("Firma adı gir");
      return;
    }

    try {
      setCreatingCompany(true);
      const created = await createCompany(name);

      setNewCompanyName("");
      await loadCompanies();

      if (created?.id) {
        setSelectedCompanyId(String(created.id));
      }
    } catch (e) {
      console.error("Create company error:", e);
      alert("Firma oluşturulamadı");
    } finally {
      setCreatingCompany(false);
    }
  }

  async function handleCompanyStatusToggle() {
    if (!selectedCompany) {
      alert("Önce firma seç");
      return;
    }

    try {
      setUpdatingCompanyStatus(true);
      await updateCompanyStatus(selectedCompany.id, !selectedCompany.is_active);
      await loadCompanies();
    } catch (e) {
      console.error("Update company status error:", e);
      alert("Firma durumu güncellenemedi");
    } finally {
      setUpdatingCompanyStatus(false);
    }
  }

  async function handleToggle(moduleKey, currentlyAssigned, currentlyEnabled) {
    if (!selectedCompanyId) {
      alert("Önce firma seç");
      return;
    }

    try {
      setSavingKey(moduleKey);

      if (!currentlyAssigned) {
        await assignCompanyModule(Number(selectedCompanyId), moduleKey);
      } else {
        await toggleCompanyModule(
          Number(selectedCompanyId),
          moduleKey,
          !currentlyEnabled
        );
      }

      await loadCompanyModules(selectedCompanyId);
    } catch (e) {
      console.error("Toggle module error:", e);
      alert("Modül işlemi başarısız");
    } finally {
      setSavingKey("");
    }
  }

  function getStatusBadge(isEnabled) {
    return (
      <span
        style={{
          ...styles.badge,
          background: isEnabled ? "#dcfce7" : "#fee2e2",
          color: isEnabled ? "#166534" : "#991b1b"
        }}
      >
        {isEnabled ? "Açık" : "Kapalı"}
      </span>
    );
  }

  function getCompanyStatusBadge(isActive) {
    return (
      <span
        style={{
          ...styles.badge,
          background: isActive ? "#dbeafe" : "#f3f4f6",
          color: isActive ? "#1d4ed8" : "#4b5563"
        }}
      >
        {isActive ? "Aktif Firma" : "Pasif Firma"}
      </span>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.headerRow}>
        <div>
          <h2 style={styles.title}>🏢 Firma ve Modül Yönetimi</h2>
          <p style={styles.subtitle}>
            Firma bazlı modül açma, kapatma ve SaaS kontrol paneli
          </p>
        </div>

        <div style={styles.userBox}>
          <div><strong>Kullanıcı:</strong> {user?.full_name || "-"}</div>
          <div><strong>Rol:</strong> {user?.role || "-"}</div>
        </div>
      </div>

      {!isSuperAdmin && (
        <div style={styles.warningBox}>
          Bu ekran sadece super_admin için tasarlanmıştır.
        </div>
      )}

      {error && <div style={styles.errorBox}>{error}</div>}

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Yeni Firma Oluştur</h3>

        <div style={styles.createRow}>
          <input
            style={styles.input}
            placeholder="Firma adı gir..."
            value={newCompanyName}
            onChange={(e) => setNewCompanyName(e.target.value)}
            disabled={!isSuperAdmin || creatingCompany}
          />

          <button
            style={styles.primaryButton}
            onClick={handleCreateCompany}
            disabled={!isSuperAdmin || creatingCompany}
          >
            {creatingCompany ? "Oluşturuluyor..." : "Firma Oluştur"}
          </button>
        </div>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Firma Seçimi</h3>

        <div style={styles.filterRow}>
          <select
            style={styles.select}
            value={selectedCompanyId}
            onChange={(e) => setSelectedCompanyId(e.target.value)}
            disabled={loadingCompanies || !isSuperAdmin}
          >
            <option value="">Firma seç</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name} {company.is_active === false ? "(Pasif)" : ""}
              </option>
            ))}
          </select>

          <button style={styles.secondaryButton} onClick={loadInitialData}>
            Yenile
          </button>

          {selectedCompany && (
            <button
              style={selectedCompany.is_active ? styles.dangerButton : styles.primaryButton}
              onClick={handleCompanyStatusToggle}
              disabled={updatingCompanyStatus}
            >
              {updatingCompanyStatus
                ? "Güncelleniyor..."
                : selectedCompany.is_active
                  ? "Firmayı Pasif Yap"
                  : "Firmayı Aktif Yap"}
            </button>
          )}
        </div>

        {selectedCompany && (
          <div style={styles.selectedCompanyBox}>
            <div style={styles.selectedCompanyName}>{selectedCompany.name}</div>
            <div>{getCompanyStatusBadge(selectedCompany.is_active)}</div>
          </div>
        )}

        {loadingCompanies && <p>Firmalar yükleniyor...</p>}
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Modül Yetkilendirme</h3>

        {(loadingModules || loadingCompanyModules) && (
          <p>Modül verileri yükleniyor...</p>
        )}

        {!loadingModules && modules.length === 0 && (
          <p>Hiç modül bulunamadı.</p>
        )}

        {!loadingModules && modules.length > 0 && (
          <div style={styles.moduleGrid}>
            {modules.map((module) => {
              const assignedModule = companyModuleMap[module.key];
              const assigned = Boolean(assignedModule);
              const enabled = Boolean(assignedModule?.is_enabled);

              return (
                <div key={module.id} style={styles.moduleCard}>
                  <div style={styles.moduleCardTop}>
                    <div>
                      <div style={styles.moduleName}>{module.name}</div>
                      <div style={styles.moduleKey}>{module.key}</div>
                    </div>
                    <div>
                      {assigned ? getStatusBadge(enabled) : getStatusBadge(false)}
                    </div>
                  </div>

                  <div style={styles.moduleDesc}>
                    {module.description || "Açıklama girilmemiş."}
                  </div>

                  <div style={styles.moduleFooter}>
                    {!assigned && (
                      <button
                        style={styles.primaryButton}
                        disabled={!selectedCompanyId || savingKey === module.key || !isSuperAdmin}
                        onClick={() => handleToggle(module.key, false, false)}
                      >
                        {savingKey === module.key ? "İşleniyor..." : "Firmaya Aç"}
                      </button>
                    )}

                    {assigned && (
                      <button
                        style={enabled ? styles.dangerButton : styles.primaryButton}
                        disabled={!selectedCompanyId || savingKey === module.key || !isSuperAdmin}
                        onClick={() => handleToggle(module.key, true, enabled)}
                      >
                        {savingKey === module.key
                          ? "İşleniyor..."
                          : enabled
                            ? "Kapat"
                            : "Yeniden Aç"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Seçili Firmanın Açık Modülleri</h3>

        {!selectedCompanyId && <p>Firma seçilmedi.</p>}

        {selectedCompanyId && !loadingCompanyModules && companyModules.length === 0 && (
          <p>Bu firmaya henüz modül atanmadı.</p>
        )}

        {selectedCompanyId && companyModules.length > 0 && (
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Modül</th>
                <th style={styles.th}>Key</th>
                <th style={styles.th}>Durum</th>
              </tr>
            </thead>
            <tbody>
              {companyModules.map((item) => (
                <tr key={item.id}>
                  <td style={styles.td}>{item.module_name}</td>
                  <td style={styles.td}>{item.module_key}</td>
                  <td style={styles.td}>{getStatusBadge(item.is_enabled)}</td>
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
    borderRadius: "14px",
    padding: "24px",
    boxShadow: "0 2px 10px rgba(0,0,0,0.06)"
  },
  headerRow: {
    display: "flex",
    justifyContent: "space-between",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "24px"
  },
  title: {
    margin: 0,
    marginBottom: "6px"
  },
  subtitle: {
    margin: 0,
    color: "#6b7280"
  },
  userBox: {
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    padding: "12px 14px",
    borderRadius: "10px",
    minWidth: "220px"
  },
  warningBox: {
    background: "#fff7ed",
    color: "#9a3412",
    border: "1px solid #fdba74",
    padding: "12px 14px",
    borderRadius: "10px",
    marginBottom: "16px"
  },
  errorBox: {
    background: "#fee2e2",
    color: "#991b1b",
    border: "1px solid #fca5a5",
    padding: "12px 14px",
    borderRadius: "10px",
    marginBottom: "16px"
  },
  section: {
    marginBottom: "24px"
  },
  sectionTitle: {
    marginBottom: "12px"
  },
  createRow: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap"
  },
  filterRow: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap"
  },
  input: {
    minWidth: "320px",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db"
  },
  select: {
    minWidth: "260px",
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #d1d5db"
  },
  selectedCompanyBox: {
    marginTop: "12px",
    display: "flex",
    alignItems: "center",
    gap: "12px",
    flexWrap: "wrap",
    background: "#f9fafb",
    border: "1px solid #e5e7eb",
    borderRadius: "10px",
    padding: "12px 14px"
  },
  selectedCompanyName: {
    fontWeight: "700",
    fontSize: "15px"
  },
  secondaryButton: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #d1d5db",
    background: "#ffffff",
    cursor: "pointer"
  },
  primaryButton: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "none",
    background: "#0f172a",
    color: "#ffffff",
    cursor: "pointer"
  },
  dangerButton: {
    padding: "10px 14px",
    borderRadius: "8px",
    border: "none",
    background: "#b91c1c",
    color: "#ffffff",
    cursor: "pointer"
  },
  moduleGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "14px"
  },
  moduleCard: {
    border: "1px solid #e5e7eb",
    borderRadius: "12px",
    padding: "16px",
    background: "#ffffff"
  },
  moduleCardTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: "12px",
    alignItems: "flex-start",
    marginBottom: "12px"
  },
  moduleName: {
    fontWeight: "700",
    fontSize: "16px"
  },
  moduleKey: {
    fontSize: "12px",
    color: "#6b7280",
    marginTop: "4px"
  },
  moduleDesc: {
    minHeight: "42px",
    color: "#4b5563",
    marginBottom: "14px"
  },
  moduleFooter: {
    display: "flex",
    justifyContent: "flex-end"
  },
  badge: {
    display: "inline-block",
    padding: "4px 10px",
    borderRadius: "999px",
    fontSize: "12px",
    fontWeight: "600"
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
  }
};

export default CompanyManagementPage;