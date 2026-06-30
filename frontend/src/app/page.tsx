"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { configApi, newsApi, breedersApi, littersApi, chickensApi, visitorsApi } from "@/lib/api";
import { Award, Layers, Users, Calendar, Newspaper, Eye, ShieldAlert } from "lucide-react";

export default function Home() {
  const [config, setConfig] = useState<any>({ websiteName: "ธรรศศรัณย์ฟาร์ม" });
  const [news, setNews] = useState<any[]>([]);
  const [breeders, setBreeders] = useState<any[]>([]);
  const [litters, setLitters] = useState<any[]>([]);
  const [stats, setStats] = useState({ breeders: 0, litters: 0, chickens: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Increment visitor count on visit
    visitorsApi.increment().catch(() => {});

    // Fetch homepage data
    Promise.all([
      configApi.get(),
      newsApi.list(),
      breedersApi.list(),
      littersApi.list(),
      chickensApi.list(),
    ])
      .then(([configData, newsData, breedersData, littersData, chickensData]) => {
        setConfig(configData);
        setNews(newsData.slice(0, 3)); // show top 3 news
        setBreeders(breedersData.slice(0, 4)); // show top 4 breeders
        setLitters(littersData.slice(0, 3)); // show top 3 litters
        setStats({
          breeders: breedersData.length,
          litters: littersData.length,
          chickens: chickensData.length,
        });
      })
      .catch((err) => console.error("Error fetching home data:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>กำลังโหลดข้อมูลฟาร์ม...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        ...styles.hero,
        backgroundImage: `url(${config.heroImageUrl || "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=1600"})`
      }}>
        <div style={styles.heroOverlay} />
        <div className="container" style={styles.heroContent}>
          <h1 style={styles.heroTitle}>
            ยินดีต้อนรับสู่ <span className="text-gradient">{config.websiteName}</span>
          </h1>
          <p style={styles.heroSub}>
            แหล่งรวมและพัฒนาสายพันธุ์ไก่ชนชั้นยอด มุ่งมั่นพัฒนาสายพันธุ์แท้ กระดูกแกร่ง แข้งจัด
          </p>
          <div style={styles.heroBtns}>
            <Link href="/breeders" className="btn btn-primary">
              ชมพ่อพันธุ์แม่พันธุ์
            </Link>
            <Link href="/litters" className="btn btn-secondary">
              ดูคอกลูกไก่ปัจจุบัน
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Counter */}
      <section className="container" style={styles.statsSection}>
        <div className="grid grid-cols-3">
          <div className="card" style={styles.statCard}>
            <Award size={36} color="#f59e0b" />
            <div>
              <div style={styles.statNum}>{stats.breeders}</div>
              <div style={styles.statLabel}>พ่อพันธุ์ / แม่พันธุ์</div>
            </div>
          </div>
          <div className="card" style={styles.statCard}>
            <Layers size={36} color="#f59e0b" />
            <div>
              <div style={styles.statNum}>{stats.litters}</div>
              <div style={styles.statLabel}>คอกลูกไก่ทั้งหมด</div>
            </div>
          </div>
          <div className="card" style={styles.statCard}>
            <Users size={36} color="#f59e0b" />
            <div>
              <div style={styles.statNum}>{stats.chickens}</div>
              <div style={styles.statLabel}>ไก่ในฟาร์มทั้งหมด</div>
            </div>
          </div>
        </div>
      </section>

      {/* News & Announcements */}
      <section className="container" style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}><Newspaper style={styles.sectionIcon} /> ข่าวสารและกิจกรรมจากฟาร์ม</h2>
          <Link href="/news" style={styles.viewAll}>ดูทั้งหมด</Link>
        </div>
        {news.length === 0 ? (
          <div className="card" style={styles.emptyCard}>
            <ShieldAlert size={32} color="#6b7280" />
            <p>ยังไม่มีประกาศข่าวสารในขณะนี้</p>
          </div>
        ) : (
          <div className="grid grid-cols-3">
            {news.map((item) => (
              <div key={item.id} className="card" style={styles.newsCard}>
                <div style={styles.newsDate}>
                  <Calendar size={14} /> {new Date(item.date).toLocaleDateString("th-TH", {
                    day: "numeric",
                    month: "long",
                    year: "numeric"
                  })}
                </div>
                <h3 style={styles.newsTitle}>{item.title}</h3>
                <p style={styles.newsContent}>{item.content}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Breeders Preview */}
      <section className="container" style={styles.section}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}><Award style={styles.sectionIcon} /> สายพันธุ์หลักของฟาร์ม (พ่อพันธุ์-แม่พันธุ์)</h2>
          <Link href="/breeders" style={styles.viewAll}>ดูทั้งหมด</Link>
        </div>
        <div className="grid grid-cols-4">
          {breeders.map((breeder) => (
            <div key={breeder.id} className="card" style={styles.breederCard}>
              <div style={styles.imageWrapper}>
                <img 
                  src={breeder.imageUrl || "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=500"} 
                  alt={breeder.name} 
                  style={styles.breederImg}
                  onError={(e) => {
                    // Fallback in case Google Drive thumbnail fails or image doesn't load
                    e.currentTarget.src = "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=500";
                  }}
                />
                <span style={styles.breederBadge(breeder.type)}>
                  {breeder.type}
                </span>
              </div>
              <div style={styles.breederInfo}>
                <h3 style={styles.breederName}>{breeder.name}</h3>
                {breeder.code && <div style={styles.breederCode}>รหัส: {breeder.code}</div>}
                <p style={styles.breederTraits}>{breeder.traits}</p>
                {breeder.status && <div style={styles.statusLabel}>สถานะ: {breeder.status}</div>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Litters Preview */}
      <section className="container" style={{ ...styles.section, marginBottom: "5rem" }}>
        <div style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}><Layers style={styles.sectionIcon} /> คอกลูกไก่ล่าสุด</h2>
          <Link href="/litters" style={styles.viewAll}>ดูทั้งหมด</Link>
        </div>
        <div className="grid grid-cols-3">
          {litters.map((litter) => (
            <div key={litter.id} className="card" style={styles.litterCard}>
              <div style={styles.imageWrapper}>
                <img 
                  src={litter.imageUrl || "https://images.unsplash.com/photo-1604848698030-c434ba08ece1?w=500"} 
                  alt={litter.batchName} 
                  style={styles.litterImg}
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1604848698030-c434ba08ece1?w=500";
                  }}
                />
                <span className="badge badge-warning" style={styles.litterBadge}>
                  {litter.status}
                </span>
              </div>
              <div style={styles.litterInfo}>
                <h3 style={styles.litterTitle}>{litter.batchName}</h3>
                <div style={styles.litterParents}>
                  <span>พ่อ: {litter.fatherName}</span>
                  <span> | </span>
                  <span>แม่: {litter.motherName}</span>
                </div>
                <div style={styles.litterFooter}>
                  <span>จำนวน: {litter.quantity} ตัว</span>
                  <span>เกิด: {litter.birthDate}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

const styles = {
  loadingContainer: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    minHeight: "50vh",
    color: "#9ca3af",
    gap: "1rem",
  },
  spinner: {
    width: "40px",
    height: "40px",
    border: "3px solid rgba(245, 158, 11, 0.1)",
    borderTop: "3px solid #f59e0b",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  },
  hero: {
    position: "relative" as const,
    backgroundPosition: "center",
    backgroundSize: "cover",
    backgroundRepeat: "no-repeat",
    height: "450px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center" as const,
  },
  heroOverlay: {
    position: "absolute" as const,
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "linear-gradient(to bottom, rgba(10, 11, 13, 0.6) 0%, rgba(10, 11, 13, 0.95) 100%)",
  },
  heroContent: {
    position: "relative" as const,
    zIndex: 1,
    maxWidth: "800px",
  },
  heroTitle: {
    fontSize: "3.5rem",
    marginBottom: "1.5rem",
    lineHeight: "1.1",
  },
  heroSub: {
    fontSize: "1.2rem",
    color: "#d1d5db",
    marginBottom: "2rem",
  },
  heroBtns: {
    display: "flex",
    gap: "1rem",
    justifyContent: "center",
  },
  statsSection: {
    marginTop: "-3rem",
    position: "relative" as const,
    zIndex: 10,
  },
  statCard: {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem",
    padding: "1.75rem",
  },
  statNum: {
    fontSize: "2rem",
    fontWeight: 800,
    color: "#fff",
    lineHeight: 1,
  },
  statLabel: {
    fontSize: "0.875rem",
    color: "#9ca3af",
    fontWeight: 500,
    marginTop: "0.25rem",
  },
  section: {
    marginTop: "4rem",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
  },
  sectionTitle: {
    fontSize: "1.6rem",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    gap: "0.6rem",
  },
  sectionIcon: {
    color: "#f59e0b",
  },
  viewAll: {
    color: "#f59e0b",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "0.95rem",
  },
  emptyCard: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    padding: "3rem",
    color: "#6b7280",
    gap: "0.5rem",
  },
  newsCard: {
    padding: "1.75rem",
  },
  newsDate: {
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
    fontSize: "0.8rem",
    color: "#f59e0b",
    marginBottom: "0.75rem",
    fontWeight: 600,
  },
  newsTitle: {
    fontSize: "1.2rem",
    marginBottom: "0.75rem",
  },
  newsContent: {
    color: "#9ca3af",
    fontSize: "0.95rem",
    display: "-webkit-box",
    WebkitLineClamp: 3,
    WebkitBoxOrient: "vertical" as const,
    overflow: "hidden",
  },
  breederCard: {
    padding: 0,
    overflow: "hidden" as const,
  },
  imageWrapper: {
    position: "relative" as const,
    height: "220px",
    background: "#191c26",
  },
  breederImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover" as const,
  },
  breederBadge: (type: string) => ({
    position: "absolute" as const,
    top: "10px",
    left: "10px",
    background: type === "พ่อพันธุ์" ? "rgba(245, 158, 11, 0.9)" : "rgba(16, 185, 129, 0.9)",
    color: "#000",
    padding: "0.25rem 0.6rem",
    borderRadius: "6px",
    fontSize: "0.75rem",
    fontWeight: 700,
  }),
  breederInfo: {
    padding: "1.25rem",
  },
  breederName: {
    fontSize: "1.1rem",
    fontWeight: 700,
    marginBottom: "0.25rem",
  },
  breederCode: {
    fontSize: "0.8rem",
    color: "#f59e0b",
    fontWeight: 600,
    marginBottom: "0.5rem",
  },
  breederTraits: {
    color: "#9ca3af",
    fontSize: "0.85rem",
    display: "-webkit-box",
    WebkitLineClamp: 2,
    WebkitBoxOrient: "vertical" as const,
    overflow: "hidden",
    height: "2.7em",
  },
  statusLabel: {
    fontSize: "0.8rem",
    color: "#6b7280",
    marginTop: "0.75rem",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    paddingTop: "0.5rem",
  },
  litterCard: {
    padding: 0,
    overflow: "hidden" as const,
  },
  litterImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover" as const,
  },
  litterBadge: {
    position: "absolute" as const,
    top: "10px",
    left: "10px",
    color: "#000",
    fontWeight: 700,
  },
  litterInfo: {
    padding: "1.25rem",
  },
  litterTitle: {
    fontSize: "1.2rem",
    fontWeight: 700,
    marginBottom: "0.25rem",
  },
  litterParents: {
    fontSize: "0.85rem",
    color: "#9ca3af",
    marginBottom: "0.75rem",
  },
  litterFooter: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.8rem",
    color: "#6b7280",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    paddingTop: "0.5rem",
  },
};

// Injection of keyframes spin
if (typeof window !== "undefined") {
  const styleEl = document.createElement("style");
  styleEl.innerHTML = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;
  document.head.appendChild(styleEl);
}
