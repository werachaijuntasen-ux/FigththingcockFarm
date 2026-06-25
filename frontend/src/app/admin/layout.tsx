"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { 
  LayoutDashboard, 
  Users, 
  Award, 
  Layers, 
  Settings, 
  Newspaper, 
  Home, 
  Lock 
} from "lucide-react";

export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if token exists
    const token = localStorage.getItem("admin_token");
    if (!token) {
      router.push("/login");
    } else {
      setAuthorized(true);
    }
    setLoading(false);
  }, [router, pathname]);

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>กำลังตรวจสอบสิทธิ์...</p>
      </div>
    );
  }

  if (!authorized) {
    return null; // will redirect to login anyway
  }

  const isActive = (path: string) => pathname === path;

  return (
    <div style={styles.adminWrapper}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        <div style={styles.sidebarHeader}>
          <Lock size={18} color="#f59e0b" />
          <span>ระบบควบคุมฟาร์ม</span>
        </div>
        <nav style={styles.navMenu}>
          <Link 
            href="/admin/dashboard" 
            style={isActive("/admin/dashboard") ? styles.activeNavLink : styles.navLink}
          >
            <LayoutDashboard size={18} />
            <span>หน้าแดชบอร์ด</span>
          </Link>
          <Link 
            href="/admin/chickens" 
            style={isActive("/admin/chickens") ? styles.activeNavLink : styles.navLink}
          >
            <Users size={18} />
            <span>จัดการข้อมูลไก่ชน</span>
          </Link>
          <Link 
            href="/admin/breeders" 
            style={isActive("/admin/breeders") ? styles.activeNavLink : styles.navLink}
          >
            <Award size={18} />
            <span>จัดการพ่อพันธุ์-แม่พันธุ์</span>
          </Link>
          <Link 
            href="/admin/litters" 
            style={isActive("/admin/litters") ? styles.activeNavLink : styles.navLink}
          >
            <Layers size={18} />
            <span>บันทึกการเกิดไก่ชน</span>
          </Link>
          <Link 
            href="/admin/coops" 
            style={isActive("/admin/coops") ? styles.activeNavLink : styles.navLink}
          >
            <Home size={18} />
            <span>จัดการสุ่ม/กรงเลี้ยง</span>
          </Link>
          <Link 
            href="/admin/news" 
            style={isActive("/admin/news") ? styles.activeNavLink : styles.navLink}
          >
            <Newspaper size={18} />
            <span>จัดการข่าวสารประกาศ</span>
          </Link>
          <Link 
            href="/admin/config" 
            style={isActive("/admin/config") ? styles.activeNavLink : styles.navLink}
          >
            <Settings size={18} />
            <span>ตั้งค่าเว็บไซต์</span>
          </Link>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main style={styles.contentArea}>
        {children}
      </main>
    </div>
  );
}

const styles = {
  loadingContainer: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    minHeight: "60vh",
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
  adminWrapper: {
    display: "flex",
    flex: 1,
    minHeight: "calc(100vh - 70px)", // viewport minus navbar height
  },
  sidebar: {
    width: "260px",
    background: "#12141c",
    borderRight: "1px solid rgba(255, 255, 255, 0.05)",
    padding: "2rem 1rem",
    display: "flex",
    flexDirection: "column" as const,
    gap: "2rem",
  },
  sidebarHeader: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontWeight: 700,
    fontSize: "1.1rem",
    paddingLeft: "0.75rem",
    color: "#fff",
  },
  navMenu: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "0.5rem",
  },
  navLink: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.75rem 1rem",
    borderRadius: "10px",
    color: "#9ca3af",
    textDecoration: "none",
    fontWeight: 500,
    fontSize: "0.95rem",
    transition: "all 0.2s",
  },
  activeNavLink: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    padding: "0.75rem 1rem",
    borderRadius: "10px",
    color: "#000",
    background: "linear-gradient(135deg, #f59e0b 0%, #d97706 100%)",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "0.95rem",
    boxShadow: "0 4px 12px rgba(245, 158, 11, 0.2)",
  },
  contentArea: {
    flex: 1,
    padding: "2.5rem",
    background: "#0a0b0d",
    overflowY: "auto" as const,
  },
};
