"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { breedersApi, littersApi, chickensApi, coopsApi, visitorsApi } from "@/lib/api";
import { Award, Layers, Users, Home, Eye, Calendar, PlusCircle } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ breeders: 0, litters: 0, chickens: 0, coops: 0 });
  const [recentChickens, setRecentChickens] = useState<any[]>([]);
  const [visitorStats, setVisitorStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      breedersApi.list(),
      littersApi.list(),
      chickensApi.list(),
      coopsApi.list(),
      visitorsApi.getStats().catch(() => []), // fallback to empty array if fails
    ])
      .then(([breeders, litters, chickens, coops, visitors]) => {
        setStats({
          breeders: breeders.length,
          litters: litters.length,
          chickens: chickens.length,
          coops: coops.length,
        });
        setRecentChickens(chickens.slice(0, 5)); // top 5
        setVisitorStats(visitors.slice(-10)); // last 10 days
      })
      .catch((err) => console.error("Error loading dashboard data:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>กำลังโหลดข้อมูลแดชบอร์ด...</p>
      </div>
    );
  }

  // Calculate max visitor count for chart scaling
  const maxVisitors = visitorStats.reduce((max, v) => (v.count > max ? v.count : max), 1);

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>ยินดีต้อนรับกลับ แอดมิน</h1>
          <p style={styles.subtitle}>นี่คือภาพรวมความเคลื่อนไหวและสถิติข้อมูลของฟาร์มไก่ชนในขณะนี้</p>
        </div>
        <Link href="/admin/chickens" className="btn btn-primary">
          <PlusCircle size={18} /> เพิ่มไก่ชนใหม่
        </Link>
      </div>

      {/* Grid of Stats */}
      <div className="grid grid-cols-4" style={{ marginBottom: "2rem" }}>
        <div className="card" style={styles.statCard}>
          <div style={styles.iconContainer("#f59e0b")}>
            <Award size={24} />
          </div>
          <div>
            <div style={styles.statNum}>{stats.breeders}</div>
            <div style={styles.statLabel}>พ่อพันธุ์-แม่พันธุ์</div>
          </div>
        </div>

        <div className="card" style={styles.statCard}>
          <div style={styles.iconContainer("#10b981")}>
            <Layers size={24} />
          </div>
          <div>
            <div style={styles.statNum}>{stats.litters}</div>
            <div style={styles.statLabel}>คอกลูกไก่ชน</div>
          </div>
        </div>

        <div className="card" style={styles.statCard}>
          <div style={styles.iconContainer("#3b82f6")}>
            <Users size={24} />
          </div>
          <div>
            <div style={styles.statNum}>{stats.chickens}</div>
            <div style={styles.statLabel}>ไก่ชนทั้งหมด</div>
          </div>
        </div>

        <div className="card" style={styles.statCard}>
          <div style={styles.iconContainer("#a855f7")}>
            <Home size={24} />
          </div>
          <div>
            <div style={styles.statNum}>{stats.coops}</div>
            <div style={styles.statLabel}>สุ่ม/กรงเลี้ยง</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2" style={{ gap: "2rem" }}>
        {/* Visitors Chart */}
        <div className="card" style={styles.chartCard}>
          <h2 style={styles.cardTitle}><Eye size={18} color="#f59e0b" /> สถิติผู้เข้าชมเว็บไซต์ (10 วันล่าสุด)</h2>
          {visitorStats.length === 0 ? (
            <p style={styles.emptyText}>ยังไม่มีสถิติผู้เข้าชม</p>
          ) : (
            <div style={styles.chartContainer}>
              <div style={styles.chartBars}>
                {visitorStats.map((stat, idx) => {
                  const percentHeight = (stat.count / maxVisitors) * 100;
                  return (
                    <div key={idx} style={styles.chartBarCol}>
                      <div style={styles.barTooltip}>{stat.count} คน</div>
                      <div 
                        style={{
                          ...styles.chartBar,
                          height: `${Math.max(percentHeight, 5)}%`
                        }} 
                      />
                      <div style={styles.chartBarLabel}>{stat.date.split('/')[0]}/{stat.date.split('/')[1]}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Recent Chickens */}
        <div className="card">
          <h2 style={styles.cardTitle}><Users size={18} color="#f59e0b" /> ไก่ชนที่ลงทะเบียนล่าสุด</h2>
          {recentChickens.length === 0 ? (
            <p style={styles.emptyText}>ยังไม่มีการลงทะเบียนไก่ชน</p>
          ) : (
            <div style={styles.recentList}>
              {recentChickens.map((chicken) => (
                <div key={chicken.id} style={styles.recentItem}>
                  <div style={styles.recentProfile}>
                    <img 
                      src={chicken.imageUrl || "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=100"} 
                      alt={chicken.name} 
                      style={styles.recentImg}
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=100";
                      }}
                    />
                    <div>
                      <h4 style={styles.recentName}>{chicken.name}</h4>
                      <span style={styles.recentSub}>
                        ห่วงขา: {chicken.tagColor} {chicken.tagNumber}
                      </span>
                    </div>
                  </div>
                  <span className="badge badge-info" style={{ textTransform: "none" }}>
                    {chicken.sex}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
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
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "2rem",
  },
  title: {
    fontSize: "2rem",
    fontWeight: 800,
  },
  subtitle: {
    fontSize: "0.95rem",
    color: "#9ca3af",
    marginTop: "0.25rem",
  },
  statCard: {
    display: "flex",
    alignItems: "center",
    gap: "1.25rem",
    padding: "1.5rem",
  },
  iconContainer: (color: string) => ({
    width: "48px",
    height: "48px",
    borderRadius: "12px",
    background: `${color}15`,
    border: `1px solid ${color}30`,
    color: color,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  }),
  statNum: {
    fontSize: "1.75rem",
    fontWeight: 800,
    color: "#fff",
    lineHeight: 1,
  },
  statLabel: {
    fontSize: "0.85rem",
    color: "#9ca3af",
    marginTop: "0.25rem",
    fontWeight: 500,
  },
  cardTitle: {
    fontSize: "1.2rem",
    fontWeight: 700,
    marginBottom: "1.5rem",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  emptyText: {
    color: "#6b7280",
    textAlign: "center" as const,
    padding: "2rem",
  },
  chartCard: {
    padding: "1.5rem",
  },
  chartContainer: {
    height: "220px",
    display: "flex",
    alignItems: "flex-end",
    paddingTop: "2rem",
    borderLeft: "1px solid rgba(255, 255, 255, 0.05)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
  },
  chartBars: {
    width: "100%",
    height: "100%",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    padding: "0 1rem",
  },
  chartBarCol: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    flex: 1,
    height: "100%",
    justifyContent: "flex-end",
    position: "relative" as const,
    cursor: "pointer",
  },
  chartBar: {
    width: "24px",
    background: "linear-gradient(to top, #d97706 0%, #f59e0b 100%)",
    borderRadius: "6px 6px 0 0",
    transition: "height 0.5s ease, filter 0.2s",
    boxShadow: "0 2px 10px rgba(245, 158, 11, 0.1)",
  },
  barTooltip: {
    position: "absolute" as const,
    bottom: "105%",
    background: "#191c26",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    padding: "0.25rem 0.5rem",
    borderRadius: "6px",
    fontSize: "0.75rem",
    color: "#fff",
    whiteSpace: "nowrap" as const,
    opacity: 0,
    transform: "translateY(5px)",
    transition: "opacity 0.2s, transform 0.2s",
    pointerEvents: "none" as const,
  },
  chartBarCol: {
    // Add CSS hover style for bar tooltip
    "&:hover .barTooltip": {
      opacity: 1,
      transform: "translateY(0)",
    }
  } as any, // TypeScript bypass
  chartBarLabel: {
    fontSize: "0.75rem",
    color: "#6b7280",
    marginTop: "0.5rem",
    position: "absolute" as const,
    top: "100%",
  },
  recentList: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "1rem",
  },
  recentItem: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingBottom: "0.75rem",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
  },
  recentProfile: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
  },
  recentImg: {
    width: "40px",
    height: "40px",
    borderRadius: "8px",
    objectFit: "cover" as const,
  },
  recentName: {
    fontSize: "0.95rem",
    fontWeight: 600,
  },
  recentSub: {
    fontSize: "0.8rem",
    color: "#6b7280",
  },
};

// Injection of extra CSS styles for chart hover tooltips
if (typeof window !== "undefined") {
  const styleEl = document.createElement("style");
  styleEl.innerHTML = `
    div[style*="justify-content: space-between"] > div:hover div[style*="opacity: 0"] {
      opacity: 1 !important;
      transform: translateY(0) !important;
    }
    div[style*="justify-content: space-between"] > div:hover div[style*="background: linear-gradient"] {
      filter: brightness(1.2);
    }
  `;
  document.head.appendChild(styleEl);
}
