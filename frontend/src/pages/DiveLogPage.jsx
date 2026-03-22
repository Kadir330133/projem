import { useEffect, useState } from "react";
import { createDiveLog, getPendingLogs, approveLog } from "../api/diveLog";
import { getMyTasks } from "../api/diveTask";

function DiveLogPage({ user }) {
  const [tasks, setTasks] = useState([]);
  const [pending, setPending] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    task_id: "",
    notes: "",
    mortality_count: 0
  });

  async function load() {
    try {
      setLoading(true);
      setError("");

      if (user.role === "diver") {
        const data = await getMyTasks();
        setTasks(Array.isArray(data) ? data : []);
      } else {
        const data = await getPendingLogs();
        setPending(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Dive log load error:", err);
      setTasks([]);
      setPending([]);
      setError(err.message || "Dive log verileri alınamadı");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleLog() {
    try {
      setError("");

      if (!form.task_id) {
        alert("Task ID zorunlu");
        return;
      }

      await createDiveLog({
        task_id: Number(form.task_id),
        notes: form.notes,
        mortality_count: Number(form.mortality_count || 0)
      });

      setForm({
        task_id: "",
        notes: "",
        mortality_count: 0
      });

      alert("Log gönderildi");
      load();
    } catch (err) {
      console.error("Dive log create error:", err);
      setError(err.message || "Log gönderilemedi");
    }
  }

  async function handleApprove(id) {
    try {
      setError("");
      await approveLog(id);
      alert("Log onaylandı");
      load();
    } catch (err) {
      console.error("Approve error:", err);
      setError(err.message || "Log onaylanamadı");
    }
  }

  return (
    <div style={styles.container}>
      <h3>Dive Log</h3>

      {error && <div style={styles.error}>{error}</div>}

      {user.role === "diver" && (
        <div style={styles.formBox}>
          <input
            placeholder="Task ID"
            value={form.task_id}
            onChange={(e) => setForm({ ...form, task_id: e.target.value })}
          />
          <input
            placeholder="Not"
            value={form.notes}
            onChange={(e) => setForm({ ...form, notes: e.target.value })}
          />
          <input
            type="number"
            placeholder="Ölüm"
            value={form.mortality_count}
            onChange={(e) => setForm({ ...form, mortality_count: e.target.value })}
          />
          <button onClick={handleLog}>Gönder</button>
        </div>
      )}

      {loading && <p>Yükleniyor...</p>}

      {user.role === "diver" && !loading && tasks.length > 0 && (
        <div style={styles.infoBox}>
          <strong>Bana Atanmış Görevler</strong>
          <ul>
            {tasks.map((t) => (
              <li key={t.id}>
                Task ID: {t.id} — {t.title || "Başlıksız Görev"} — Cage: {t.cage_id}
              </li>
            ))}
          </ul>
        </div>
      )}

      {user.role !== "diver" && !loading && pending.length === 0 && (
        <p>Onay bekleyen log yok</p>
      )}

      {user.role !== "diver" && (
        <ul>
          {pending.map((p) => (
            <li key={p.id}>
              Task: {p.task_id} — Ölüm: {p.mortality_count} — Status: {p.status}
              <button style={styles.approveButton} onClick={() => handleApprove(p.id)}>
                Onayla
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

const styles = {
  container: {
    background: "#fff",
    padding: "20px",
    borderRadius: "10px"
  },
  formBox: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "20px"
  },
  infoBox: {
    marginBottom: "20px",
    padding: "12px",
    borderRadius: "8px",
    background: "#f8fafc"
  },
  error: {
    marginBottom: "12px",
    padding: "10px",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#991b1b"
  },
  approveButton: {
    marginLeft: "10px"
  }
};

export default DiveLogPage;