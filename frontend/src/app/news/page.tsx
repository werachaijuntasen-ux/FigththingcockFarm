"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { newsApi } from "@/lib/api";
import { Newspaper, Calendar, ShieldAlert } from "lucide-react";

export default function NewsList() {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    // Check if admin is logged in
    const token = typeof window !== "undefined" ? localStorage.getItem("admin_token") : null;
    setIsAdmin(!!token);

    newsApi.list()
      .then(setNews)
      .catch((err) => console.error("Error loading news:", err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>กำลังโหลดข่าวสาร...</p>
      </div>
    );
  }

  return (
    <div className="container" style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}><Newspaper style={styles.titleIcon} /> ข่าวสารและกิจกรรม</h1>
        <p style={styles.subtitle}>ข่าวสารการพัฒนาสายพันธุ์ วัคซีน และกิจกรรมความเคลื่อนไหวจากฟาร์ม</p>
        {isAdmin && (
          <Link href="/admin/news" className="btn btn-primary" style={{ marginTop: "1rem" }}>
            จัดการข่าวสาร (หลังบ้าน)
          </Link>
        )}
      </div>

      {news.length === 0 ? (
        <div className="card" style={styles.emptyCard}>
          <ShieldAlert size={32} color="#6b7280" />
          <p>ยังไม่มีข่าวสารหรือประกาศกิจกรรมในขณะนี้</p>
        </div>
      ) : (
        <div style={styles.timeline}>
          {news.map((item) => (
            <div key={item.id} className="card" style={styles.newsCard}>
              <div style={styles.newsDate}>
                <Calendar size={16} /> {new Date(item.date).toLocaleDateString("th-TH", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit"
                })} น.
              </div>
              <h2 style={styles.newsTitle}>{item.title}</h2>
              <div style={styles.divider} />
              <p style={styles.newsContent}>{item.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    paddingTop: "2.5rem",
    paddingBottom: "5rem",
    maxWidth: "800px", // Centered single column for news reading
  },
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
    marginBottom: "3rem",
    textAlign: "center" as const,
  },
  title: {
    fontSize: "2.2rem",
    fontWeight: 800,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.75rem",
  },
  titleIcon: {
    color: "#f59e0b",
  },
  subtitle: {
    fontSize: "1.1rem",
    color: "#9ca3af",
    marginTop: "0.5rem",
  },
  emptyCard: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    padding: "3rem",
    color: "#6b7280",
    gap: "0.5rem",
    textAlign: "center" as const,
  },
  timeline: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "2rem",
  },
  newsCard: {
    padding: "2rem",
  },
  newsDate: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.85rem",
    color: "#f59e0b",
    fontWeight: 600,
    marginBottom: "1rem",
  },
  newsTitle: {
    fontSize: "1.5rem",
    fontWeight: 700,
    marginBottom: "1rem",
    color: "#fff",
  },
  divider: {
    height: "1px",
    background: "rgba(255, 255, 255, 0.05)",
    marginBottom: "1rem",
  },
  newsContent: {
    color: "#d1d5db",
    fontSize: "1.05rem",
    lineHeight: "1.7",
    whiteSpace: "pre-line" as const, // Preserves line breaks from admin editor
  },
};
