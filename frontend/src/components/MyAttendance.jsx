import { useEffect, useState } from "react";
import { getMyLogs, getMyStatus } from "../api/attendance";

function MyAttendance() {
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([]);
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

      const statusData = await getMyStatus(token);
      const logsData = await getMyLogs(token);

      setStatus(statusData);
      setLogs(logsData);
    } catch (err) {
      setError(err.message || "Attendance verileri alınamadı");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return <div style={styles.box}>Yükleniyor...</div>;
  }

  if (error) {
    return <div style={styles.box}>{error}</div>;
  }

  return (
    <div style={styles.container}>
      <div style={styles.statusBox}>
        <h3>Attendance Durumum</h3>
        <p>
          <strong>Durum:</strong>{" "}
          {status?.current_status === "inside" ? "İçeride 🟢" : "Dışarıda 🔴"}
        </p>
        <p>
          <strong>Son İşlem:</strong> {status?.last_action || "-"}
        </p>
        <p>
          <strong>Son Zaman:</strong> {status?.last_logged_at || "-"}
        </p>
      </div>

      <div style={styles.logsBox}>
        <h4>Geçmiş Kayıtlar</h4>

        {logs.length === 0 ? (
          <p>Kayıt bulunamadı.</p>
        ) : (
          logs.map((log) => (
            <div key={log.id} style={styles.logItem}>
              <p>
                <strong>İşlem:</strong> {log.action}
              </p>
              <p>
                <strong>Kart UID:</strong> {log.card_uid}
              </p>
              <p>
                <strong>Cihaz:</strong> {log.device_name || "-"}
              </p>
              <p>
                <strong>Zaman:</strong> {log.logged_at}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  box: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  statusBox: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  logsBox: {
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  logItem: {
    padding: "12px",
    borderRadius: "8px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
    marginBottom: "10px",
  },
};

export default MyAttendance;