import { useState } from "react";
import { downloadMonthlyReport } from "../api/report";

function ReportDownload() {
  const [month, setMonth] = useState(3);
  const [year, setYear] = useState(2026);
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    try {
      setLoading(true);

      const token = localStorage.getItem("aquamind_token");

      const blob = await downloadMonthlyReport(month, year, token);

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `attendance_${year}_${month}.xlsx`;
      a.click();
    } catch (err) {
      alert("Rapor indirilemedi ❌");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.container}>
      <h3>Rapor İndir</h3>

      <input
        type="number"
        value={month}
        onChange={(e) => setMonth(Number(e.target.value))}
        style={styles.input}
      />

      <input
        type="number"
        value={year}
        onChange={(e) => setYear(Number(e.target.value))}
        style={styles.input}
      />

      <button onClick={handleDownload} style={styles.button}>
        {loading ? "İndiriliyor..." : "Excel İndir"}
      </button>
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
    background: "#16a34a",
    color: "#fff",
    cursor: "pointer",
  },
};

export default ReportDownload;