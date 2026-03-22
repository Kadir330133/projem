import { useState } from "react";
import { scanCard } from "../api/attendance";

function ScanCard() {
  const [cardUid, setCardUid] = useState("");
  const [action, setAction] = useState("entry");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);

  async function handleScan() {
    setLoading(true);
    setMessage("");
    setResult(null);

    try {
      const token = localStorage.getItem("aquamind_token");
      const data = await scanCard(cardUid, action, token);

      setResult(data);
      setMessage("Kart okutma başarılı ✅");
      setCardUid("");
    } catch (err) {
      setMessage(err.message || "Kart okutma sırasında hata oluştu ❌");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <h3>Kart Okut</h3>

      <input
        type="text"
        placeholder="Kart UID (örnek: CARD_002)"
        value={cardUid}
        onChange={(e) => setCardUid(e.target.value)}
        style={styles.input}
      />

      <select
        value={action}
        onChange={(e) => setAction(e.target.value)}
        style={styles.input}
      >
        <option value="entry">Giriş</option>
        <option value="exit">Çıkış</option>
      </select>

      <button onClick={handleScan} style={styles.button} disabled={loading}>
        {loading ? "Gönderiliyor..." : "Kartı Okut"}
      </button>

      {message && <p>{message}</p>}

      {result && (
        <div style={styles.resultBox}>
          <p><strong>User ID:</strong> {result.user_id}</p>
          <p><strong>Kart UID:</strong> {result.card_uid}</p>
          <p><strong>İşlem:</strong> {result.action}</p>
          <p><strong>Cihaz:</strong> {result.device_name}</p>
          <p><strong>Firma ID:</strong> {result.company_id}</p>
          <p><strong>Sistem ID:</strong> {result.system_id}</p>
          <p><strong>Zaman:</strong> {result.logged_at}</p>
        </div>
      )}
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
  resultBox: {
    marginTop: "12px",
    padding: "14px",
    borderRadius: "8px",
    background: "#f8fafc",
    border: "1px solid #e2e8f0",
  },
};

export default ScanCard;