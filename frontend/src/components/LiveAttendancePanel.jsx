import { useEffect, useState } from "react";
import { getLiveAttendance } from "../api/attendance";

function LiveAttendancePanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("aquamind_token");

      if (!token) {
        throw new Error("Oturum bulunamadı");
      }

      const data = await getLiveAttendance(token);
      setItems(data);
    } catch (err) {
      setError(err.message || "Canlı panel verisi alınamadı");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();

    const interval = setInterval(() => {
      loadData();
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return <div style={styles.panel}>Yükleniyor...</div>;
  }

  if (error) {
    return <div style={styles.panel}>{error}</div>;
  }

  return (
    <div style={styles.panel}>
      <div style={styles.header}>
        <h3 style={styles.title}>Canlı Attendance Paneli</h3>
        <button onClick={loadData} style={styles.refreshButton}>
          Yenile
        </button>
      </div>

      {items.length === 0 ? (
        <p>Kayıt bulunamadı.</p>
      ) : (
        <div style={styles.grid}>
          {items.map((item) => (
            <div key={item.user_id} style={styles.card}>
              <div style={styles.statusRow}>
                <span
                  style={{
                    ...styles.badge,
                    background:
                      item.current_status === "inside" ? "#16a34a" : "#dc2626",
                  }}
                >
                  {item.current_status === "inside" ? "İçeride" : "Dışarıda"}
                </span>
              </div>

              <p><strong>Ad Soyad:</strong> {item.full_name}</p>
              <p><strong>Email:</strong> {item.email}</p>
              <p><strong>Rol:</strong> {item.role}</p>
              <p><strong>Firma ID:</strong> {item.company_id ?? "-"}</p>
              <p><strong>Sistem ID:</strong> {item.system_id ?? "-"}</p>
              <p><strong>Son İşlem:</strong> {item.last_action || "-"}</p>
              <p><strong>Son Zaman:</strong> {item.last_logged_at || "-"}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  panel: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
  },
  title: {
    margin: 0,
  },
  refreshButton: {
    padding: "10px 14px",
    border: "none",
    borderRadius: "8px",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "16px",
  },
  card: {
    background: "#f8fafc",
    borderRadius: "10px",
    padding: "16px",
    border: "1px solid #e2e8f0",
  },
  statusRow: {
    marginBottom: "12px",
  },
  badge: {
    display: "inline-block",
    color: "#fff",
    borderRadius: "999px",
    padding: "6px 12px",
    fontSize: "13px",
    fontWeight: "bold",
  },
};

export default LiveAttendancePanel;