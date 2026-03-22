import { useMemo, useState } from "react";
import AssignCard from "../components/AssignCard";
import ScanCard from "../components/ScanCard";
import MyAttendance from "../components/MyAttendance";
import ReportDownload from "../components/ReportDownload";
import LiveAttendancePanel from "../components/LiveAttendancePanel";

import TaskPage from "./TaskPage";
import DiveLogPage from "./DiveLogPage";
import UserManagementPage from "./UserManagementPage";
import CompanyManagementPage from "./CompanyManagementPage";

function DashboardPage({ user, onLogout }) {
  const [activeSection, setActiveSection] = useState("home");

  const isSuperAdmin = user?.role === "super_admin";

  const quickStats = useMemo(() => {
    return [
      {
        title: "Rol",
        value: user?.role || "-",
        subtitle: "Sistemdeki yetki seviyen",
        emoji: "🛡️",
      },
      {
        title: "Firma",
        value: user?.company_id ?? "-",
        subtitle: "Bağlı firma kapsamı",
        emoji: "🏢",
      },
      {
        title: "Şehir",
        value: user?.city_id ?? "-",
        subtitle: "Bağlı şehir kapsamı",
        emoji: "🌍",
      },
      {
        title: "Sistem",
        value: user?.system_id ?? "-",
        subtitle: "Bağlı sistem kapsamı",
        emoji: "⚙️",
      },
    ];
  }, [user]);

  const menuItems = [
    { key: "home", label: "Ana Sayfa", icon: "🏠" },
    { key: "assign-card", label: "Kart Tanımla", icon: "🪪" },
    { key: "scan-card", label: "Kart Okut", icon: "📡" },
    { key: "my-status", label: "Attendance", icon: "🕒" },
    { key: "live-panel", label: "Canlı Panel", icon: "📊" },
    { key: "reports", label: "Raporlar", icon: "📄" },
    { key: "tasks", label: "Görevler", icon: "✅" },
    { key: "logs", label: "Dive Log", icon: "🤿" },
    { key: "users", label: "Personel Yönetimi", icon: "👥" },
    ...(isSuperAdmin
      ? [{ key: "companies", label: "Firma Yönetimi", icon: "🏢" }]
      : []),
  ];

  function getSectionTitle() {
    switch (activeSection) {
      case "home":
        return "Genel Bakış";
      case "assign-card":
        return "Kart Tanımlama";
      case "scan-card":
        return "Kart Okutma";
      case "my-status":
        return "Attendance";
      case "live-panel":
        return "Canlı Attendance Paneli";
      case "reports":
        return "Raporlar";
      case "tasks":
        return "Görev Yönetimi";
      case "logs":
        return "Dive Log";
      case "users":
        return "Personel Yönetimi";
      case "companies":
        return "Firma ve Modül Yönetimi";
      default:
        return "Kontrol Paneli";
    }
  }

  function renderHomeContent() {
    return (
      <div style={styles.homeWrapper}>
        <div style={styles.heroCard}>
          <div>
            <div style={styles.heroBadge}>AquaMind SaaS Kontrol Merkezi</div>
            <h3 style={styles.heroTitle}>Hoş geldin, {user?.full_name || "Kullanıcı"}</h3>
            <p style={styles.heroText}>
              Buradan operasyonu, personeli, görevleri ve firma bazlı SaaS modüllerini
              tek panelden yönetebilirsin.
            </p>
          </div>

          <div style={styles.heroGlow} />
        </div>

        <div style={styles.statGrid}>
          {quickStats.map((item) => (
            <div key={item.title} style={styles.statCard}>
              <div style={styles.statIcon}>{item.emoji}</div>
              <div style={styles.statTitle}>{item.title}</div>
              <div style={styles.statValue}>{item.value}</div>
              <div style={styles.statSubtitle}>{item.subtitle}</div>
            </div>
          ))}
        </div>

        <div style={styles.actionSection}>
          <div style={styles.sectionHeader}>
            <h3 style={styles.sectionTitle}>Hızlı Geçiş</h3>
            <p style={styles.sectionSubtitle}>
              En sık kullanacağın modüllere tek dokunuşla geç
            </p>
          </div>

          <div style={styles.quickActionGrid}>
            <button style={styles.quickActionCard} onClick={() => setActiveSection("tasks")}>
              <span style={styles.quickActionEmoji}>✅</span>
              <span style={styles.quickActionTitle}>Görevler</span>
              <span style={styles.quickActionText}>Atanan işleri ve sistem görevlerini yönet</span>
            </button>

            <button style={styles.quickActionCard} onClick={() => setActiveSection("logs")}>
              <span style={styles.quickActionEmoji}>🤿</span>
              <span style={styles.quickActionTitle}>Dive Log</span>
              <span style={styles.quickActionText}>Dalış kayıtlarını gir ve takip et</span>
            </button>

            <button style={styles.quickActionCard} onClick={() => setActiveSection("users")}>
              <span style={styles.quickActionEmoji}>👥</span>
              <span style={styles.quickActionTitle}>Personel</span>
              <span style={styles.quickActionText}>Rol ve scope bazlı kullanıcıları yönet</span>
            </button>

            {isSuperAdmin && (
              <button
                style={styles.quickActionCard}
                onClick={() => setActiveSection("companies")}
              >
                <span style={styles.quickActionEmoji}>🏢</span>
                <span style={styles.quickActionTitle}>Firmalar</span>
                <span style={styles.quickActionText}>
                  Şirketleri ve modül yetkilerini SaaS mantığıyla yönet
                </span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  function renderContent() {
    switch (activeSection) {
      case "home":
        return renderHomeContent();

      case "assign-card":
        return <AssignCard user={user} />;

      case "scan-card":
        return <ScanCard />;

      case "my-status":
        return <MyAttendance />;

      case "live-panel":
        return <LiveAttendancePanel />;

      case "reports":
        return <ReportDownload />;

      case "tasks":
        return <TaskPage user={user} />;

      case "logs":
        return <DiveLogPage user={user} />;

      case "users":
        return <UserManagementPage user={user} />;

      case "companies":
        return isSuperAdmin ? (
          <CompanyManagementPage user={user} />
        ) : (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>🔒</div>
            <h3 style={styles.emptyTitle}>Bu alana erişimin yok</h3>
            <p style={styles.emptyText}>
              Firma yönetimi sadece super_admin kullanıcıları için açıktır.
            </p>
          </div>
        );

      default:
        return renderHomeContent();
    }
  }

  return (
    <div style={styles.container}>
      <aside style={styles.sidebar}>
        <div style={styles.sidebarTop}>
          <div style={styles.brandBox}>
            <div style={styles.brandLogo}>A</div>
            <div>
              <h2 style={styles.logo}>AquaMind</h2>
              <div style={styles.logoSub}>Operations • SaaS • Control</div>
            </div>
          </div>

          <div style={styles.profileMiniCard}>
            <div style={styles.profileName}>{user?.full_name || "-"}</div>
            <div style={styles.profileRole}>{user?.role || "-"}</div>
          </div>
        </div>

        <div style={styles.menuGroup}>
          {menuItems.map((item) => {
            const active = activeSection === item.key;

            return (
              <button
                key={item.key}
                style={{
                  ...styles.menuButton,
                  ...(active ? styles.menuButtonActive : {}),
                }}
                onClick={() => setActiveSection(item.key)}
              >
                <span style={styles.menuIcon}>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <button style={styles.logoutButton} onClick={onLogout}>
          Çıkış Yap
        </button>
      </aside>

      <main style={styles.main}>
        <div style={styles.topCard}>
          <div style={styles.topCardHeader}>
            <div>
              <div style={styles.pageEyebrow}>Kontrol Paneli</div>
              <h2 style={styles.title}>{getSectionTitle()}</h2>
            </div>

            <div style={styles.statusPill}>
              <span style={styles.statusDot} />
              Sistem aktif
            </div>
          </div>

          <div style={styles.infoGrid}>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Ad Soyad</span>
              <span style={styles.infoValue}>{user?.full_name || "-"}</span>
            </div>

            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Email</span>
              <span style={styles.infoValue}>{user?.email || "-"}</span>
            </div>

            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Rol</span>
              <span style={styles.infoValue}>{user?.role || "-"}</span>
            </div>

            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Firma ID</span>
              <span style={styles.infoValue}>{user?.company_id ?? "-"}</span>
            </div>

            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Şehir ID</span>
              <span style={styles.infoValue}>{user?.city_id ?? "-"}</span>
            </div>

            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>Sistem ID</span>
              <span style={styles.infoValue}>{user?.system_id ?? "-"}</span>
            </div>
          </div>
        </div>

        <div style={styles.contentArea}>{renderContent()}</div>
      </main>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    display: "flex",
    background:
      "linear-gradient(135deg, #eef4ff 0%, #f8fbff 45%, #f3f7fb 100%)",
  },
  sidebar: {
    width: "290px",
    background: "linear-gradient(180deg, #081225 0%, #0f172a 55%, #111827 100%)",
    color: "#ffffff",
    padding: "22px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "18px",
    boxShadow: "8px 0 24px rgba(15, 23, 42, 0.18)",
  },
  sidebarTop: {
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  brandBox: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
  },
  brandLogo: {
    width: "46px",
    height: "46px",
    borderRadius: "14px",
    background: "linear-gradient(135deg, #06b6d4 0%, #2563eb 100%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "22px",
    fontWeight: "700",
    boxShadow: "0 10px 22px rgba(37, 99, 235, 0.35)",
  },
  logo: {
    margin: 0,
    fontSize: "24px",
    fontWeight: "800",
    letterSpacing: "0.2px",
  },
  logoSub: {
    fontSize: "12px",
    color: "rgba(255,255,255,0.68)",
    marginTop: "3px",
  },
  profileMiniCard: {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: "14px",
    padding: "12px 14px",
    backdropFilter: "blur(8px)",
  },
  profileName: {
    fontWeight: "700",
    fontSize: "14px",
    marginBottom: "4px",
  },
  profileRole: {
    fontSize: "12px",
    color: "rgba(255,255,255,0.7)",
  },
  menuGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  menuButton: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "13px 14px",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: "12px",
    background: "rgba(255,255,255,0.04)",
    color: "#ffffff",
    cursor: "pointer",
    textAlign: "left",
    fontSize: "14px",
    transition: "all 0.18s ease",
  },
  menuButtonActive: {
    background: "linear-gradient(135deg, #1d4ed8 0%, #0ea5e9 100%)",
    border: "1px solid rgba(255,255,255,0.18)",
    boxShadow: "0 12px 24px rgba(14, 165, 233, 0.22)",
    transform: "translateX(2px)",
  },
  menuIcon: {
    width: "22px",
    textAlign: "center",
    fontSize: "16px",
  },
  logoutButton: {
    marginTop: "auto",
    padding: "13px 14px",
    border: "none",
    borderRadius: "12px",
    background: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "700",
    boxShadow: "0 10px 20px rgba(220, 38, 38, 0.24)",
  },
  main: {
    flex: 1,
    padding: "26px",
  },
  topCard: {
    background: "rgba(255,255,255,0.82)",
    borderRadius: "20px",
    padding: "24px",
    boxShadow: "0 14px 34px rgba(15, 23, 42, 0.08)",
    border: "1px solid rgba(255,255,255,0.65)",
    backdropFilter: "blur(10px)",
    marginBottom: "20px",
  },
  topCardHeader: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: "16px",
    flexWrap: "wrap",
    marginBottom: "18px",
  },
  pageEyebrow: {
    fontSize: "12px",
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: "1px",
    color: "#2563eb",
    marginBottom: "6px",
  },
  title: {
    margin: 0,
    fontSize: "32px",
    fontWeight: "800",
    color: "#0f172a",
  },
  statusPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 14px",
    borderRadius: "999px",
    background: "#ecfdf5",
    color: "#166534",
    fontWeight: "700",
    fontSize: "13px",
    border: "1px solid #bbf7d0",
  },
  statusDot: {
    width: "10px",
    height: "10px",
    borderRadius: "999px",
    background: "#22c55e",
    boxShadow: "0 0 0 4px rgba(34, 197, 94, 0.16)",
  },
  infoGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
    gap: "12px",
  },
  infoItem: {
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    padding: "14px",
    borderRadius: "14px",
    border: "1px solid #e5eefb",
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  infoLabel: {
    fontSize: "12px",
    textTransform: "uppercase",
    letterSpacing: "0.7px",
    color: "#64748b",
    fontWeight: "700",
  },
  infoValue: {
    fontSize: "16px",
    fontWeight: "700",
    color: "#0f172a",
    wordBreak: "break-word",
  },
  contentArea: {
    minHeight: "420px",
  },
  homeWrapper: {
    display: "flex",
    flexDirection: "column",
    gap: "20px",
  },
  heroCard: {
    position: "relative",
    overflow: "hidden",
    background: "linear-gradient(135deg, #0f172a 0%, #0b3b6f 55%, #0ea5e9 100%)",
    color: "#ffffff",
    borderRadius: "22px",
    padding: "28px",
    minHeight: "180px",
    boxShadow: "0 18px 42px rgba(15, 23, 42, 0.18)",
  },
  heroBadge: {
    display: "inline-block",
    padding: "8px 12px",
    borderRadius: "999px",
    background: "rgba(255,255,255,0.12)",
    border: "1px solid rgba(255,255,255,0.18)",
    fontSize: "12px",
    fontWeight: "700",
    marginBottom: "14px",
  },
  heroTitle: {
    margin: 0,
    fontSize: "32px",
    fontWeight: "800",
    marginBottom: "10px",
    maxWidth: "760px",
  },
  heroText: {
    margin: 0,
    fontSize: "15px",
    lineHeight: "1.7",
    maxWidth: "760px",
    color: "rgba(255,255,255,0.9)",
  },
  heroGlow: {
    position: "absolute",
    right: "-60px",
    top: "-30px",
    width: "220px",
    height: "220px",
    borderRadius: "999px",
    background: "radial-gradient(circle, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 68%)",
    pointerEvents: "none",
  },
  statGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
  },
  statCard: {
    background: "#ffffff",
    borderRadius: "18px",
    padding: "18px",
    border: "1px solid #e5eefb",
    boxShadow: "0 10px 28px rgba(15, 23, 42, 0.05)",
  },
  statIcon: {
    fontSize: "24px",
    marginBottom: "10px",
  },
  statTitle: {
    fontSize: "13px",
    fontWeight: "700",
    color: "#64748b",
    marginBottom: "8px",
  },
  statValue: {
    fontSize: "24px",
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: "6px",
  },
  statSubtitle: {
    fontSize: "13px",
    color: "#64748b",
    lineHeight: "1.5",
  },
  actionSection: {
    background: "#ffffff",
    borderRadius: "20px",
    padding: "22px",
    border: "1px solid #e5eefb",
    boxShadow: "0 10px 28px rgba(15, 23, 42, 0.05)",
  },
  sectionHeader: {
    marginBottom: "16px",
  },
  sectionTitle: {
    margin: 0,
    marginBottom: "6px",
    fontSize: "22px",
    color: "#0f172a",
  },
  sectionSubtitle: {
    margin: 0,
    color: "#64748b",
    fontSize: "14px",
  },
  quickActionGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
    gap: "14px",
  },
  quickActionCard: {
    border: "1px solid #e5eefb",
    borderRadius: "16px",
    background: "linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)",
    padding: "18px",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    gap: "8px",
    cursor: "pointer",
    textAlign: "left",
    boxShadow: "0 8px 20px rgba(15, 23, 42, 0.04)",
  },
  quickActionEmoji: {
    fontSize: "24px",
  },
  quickActionTitle: {
    fontSize: "16px",
    fontWeight: "800",
    color: "#0f172a",
  },
  quickActionText: {
    fontSize: "13px",
    color: "#64748b",
    lineHeight: "1.55",
  },
  emptyState: {
    background: "#ffffff",
    borderRadius: "18px",
    padding: "36px",
    boxShadow: "0 10px 28px rgba(15, 23, 42, 0.05)",
    border: "1px solid #e5eefb",
    textAlign: "center",
  },
  emptyIcon: {
    fontSize: "38px",
    marginBottom: "12px",
  },
  emptyTitle: {
    margin: 0,
    marginBottom: "8px",
    color: "#0f172a",
  },
  emptyText: {
    margin: 0,
    color: "#64748b",
  },
};

export default DashboardPage;