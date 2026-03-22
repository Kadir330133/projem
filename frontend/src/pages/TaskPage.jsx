import { useEffect, useState } from "react";
import { createTask, getMyTasks, getSystemTasks } from "../api/diveTask";

function TaskPage({ user }) {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    cage_id: "",
    assigned_to: "",
    title: ""
  });

  async function load() {
    try {
      setLoading(true);
      setError("");

      const data =
        user.role === "diver"
          ? await getMyTasks()
          : await getSystemTasks();

      setTasks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Task load error:", err);
      setTasks([]);
      setError(err.message || "Görevler alınamadı");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleCreate() {
    try {
      setError("");

      if (!form.cage_id || !form.assigned_to || !form.title) {
        alert("Cage ID, Diver ID ve Başlık zorunlu");
        return;
      }

      await createTask({
        cage_id: Number(form.cage_id),
        assigned_to: Number(form.assigned_to),
        title: form.title
      });

      setForm({
        cage_id: "",
        assigned_to: "",
        title: ""
      });

      alert("Görev oluşturuldu");
      load();
    } catch (err) {
      console.error("Task create error:", err);
      setError(err.message || "Görev oluşturulamadı");
    }
  }

  return (
    <div style={styles.container}>
      <h3>Görevler</h3>

      {error && <div style={styles.error}>{error}</div>}

      {user.role !== "diver" && (
        <div style={styles.formBox}>
          <input
            placeholder="Cage ID"
            value={form.cage_id}
            onChange={(e) => setForm({ ...form, cage_id: e.target.value })}
          />
          <input
            placeholder="Diver ID"
            value={form.assigned_to}
            onChange={(e) => setForm({ ...form, assigned_to: e.target.value })}
          />
          <input
            placeholder="Başlık"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <button onClick={handleCreate}>Görev Ata</button>
        </div>
      )}

      {loading && <p>Yükleniyor...</p>}

      {!loading && tasks.length === 0 && <p>Görev bulunamadı</p>}

      <ul>
        {tasks.map((t) => (
          <li key={t.id}>
            <strong>{t.title || "Başlıksız Görev"}</strong> — Cage: {t.cage_id} — Status: {t.status}
          </li>
        ))}
      </ul>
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
  error: {
    marginBottom: "12px",
    padding: "10px",
    borderRadius: "8px",
    background: "#fee2e2",
    color: "#991b1b"
  }
};

export default TaskPage;