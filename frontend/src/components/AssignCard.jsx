import { useState } from "react";
import { assignCard } from "../api/attendance";

function AssignCard({ user }) {
  const [cardUid, setCardUid] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleAssign() {
    setLoading(true);
    setMessage("");

    try {
      const token = localStorage.getItem("aquamind_token");

      await assignCard(user.id, cardUid, token);

      setMessage("Kart başarıyla tanımlandı ✅");
      setCardUid("");
    } catch (err) {
      setMessage(err.message || "Hata oluştu ❌");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <h3>Kart Tanımla</h3>

      <input
        type="text"
        placeholder="Kart UID (örnek: CARD_002)"
        value={cardUid}
        onChange={(e) => setCardUid(e.target.value)}
        style={styles.input}
      />

      <button onClick={handleAssign} style={styles.button} disabled={loading}>
        {loading ? "Kaydediliyor..." : "Kaydet"}
      </button>

      {message && <p>{message}</p>}
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  input: {
    padding: "10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
  },
  button: {
    padding: "10px",
    borderRadius: "6px",
    border: "none",
    background: "#2563eb",
    color: "#fff",
    cursor: "pointer",
  },
};

export default AssignCard;