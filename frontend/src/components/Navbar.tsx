"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { configApi } from "@/lib/api";
import { Shield, LogOut, Menu, X, Home, Award, HelpCircle, Layers, FileText } from "lucide-react";

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [config, setConfig] = useState<any>({ websiteName: "ธรรศศรัณย์ฟาร์ม" });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    // Check auth status
    const token = localStorage.getItem("admin_token");
    setIsAdmin(!!token);

    // Fetch config
    configApi.get().then(setConfig).catch(() => {});
  }, [pathname]);

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    setIsAdmin(false);
    router.push("/");
    router.refresh();
  };

  const isActive = (path: string) => pathname === path;

  return (
    <nav style={styles.nav}>
      <div className="container" style={styles.container}>
        <Link href="/" style={styles.logoContainer}>
          {config.logoUrl && (
            <img src={config.logoUrl} alt="Logo" style={styles.logo} />
          )}
          <span style={styles.logoText}>{config.websiteName}</span>
        </Link>

        {/* Desktop Menu */}
        <div style={styles.menu}>
          <Link href="/" style={isActive("/") ? styles.activeLink : styles.link}>
            <Home size={16} /> หน้าหลัก
          </Link>
          <Link href="/breeders" style={isActive("/breeders") ? styles.activeLink : styles.link}>
            <Award size={16} /> พ่อพันธุ์-แม่พันธุ์
          </Link>
          <Link href="/litters" style={isActive("/litters") ? styles.activeLink : styles.link}>
            <Layers size={16} /> คอกลูกไก่
          </Link>
          <Link href="/news" style={isActive("/news") ? styles.activeLink : styles.link}>
            <FileText size={16} /> ข่าวสาร
          </Link>

          {isAdmin ? (
            <>
              <Link href="/admin/dashboard" style={pathname.startsWith("/admin") ? styles.adminActiveBtn : styles.adminBtn}>
                <Shield size={16} /> ระบบจัดการฟาร์ม
              </Link>
              <button onClick={handleLogout} style={styles.logoutBtn}>
                <LogOut size={16} /> ออกจากระบบ
              </button>
            </>
          ) : (
            <Link href="/login" style={styles.loginBtn}>
              <Shield size={16} /> เข้าสู่ระบบแอดมิน
            </Link>
          )}
        </div>

        {/* Mobile menu toggle */}
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={styles.mobileToggle}>
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div style={styles.mobileDrawer}>
          <Link href="/" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>
            หน้าหลัก
          </Link>
          <Link href="/breeders" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>
            พ่อพันธุ์-แม่พันธุ์
          </Link>
          <Link href="/litters" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>
            คอกลูกไก่
          </Link>
          <Link href="/news" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLink}>
            ข่าวสาร
          </Link>
          
          <div style={styles.mobileDivider} />
          
          {isAdmin ? (
            <>
              <Link href="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} style={styles.mobileAdminLink}>
                ระบบจัดการฟาร์ม
              </Link>
              <button onClick={() => { handleLogout(); setMobileMenuOpen(false); }} style={styles.mobileLogoutBtn}>
                ออกจากระบบ
              </button>
            </>
          ) : (
            <Link href="/login" onClick={() => setMobileMenuOpen(false)} style={styles.mobileLoginLink}>
              เข้าสู่ระบบแอดมิน
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}

const styles = {
  nav: {
    background: "rgba(10, 11, 13, 0.8)",
    backdropFilter: "blur(12px)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
    position: "sticky" as const,
    top: 0,
    zIndex: 100,
    height: "70px",
    display: "flex",
    alignItems: "center",
  },
  container: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
  },
  logoContainer: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    textDecoration: "none",
    color: "#fff",
  },
  logo: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    objectFit: "cover" as const,
    border: "1.5px solid #f59e0b",
  },
  logoText: {
    fontWeight: 700,
    fontSize: "1.2rem",
    letterSpacing: "-0.02em",
  },
  menu: {
    display: "flex",
    alignItems: "center",
    gap: "1.5rem",
  },
  link: {
    color: "#9ca3af",
    textDecoration: "none",
    fontSize: "0.95rem",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
    transition: "color 0.2s ease",
  },
  activeLink: {
    color: "#f59e0b",
    textDecoration: "none",
    fontSize: "0.95rem",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
  },
  adminBtn: {
    background: "rgba(245, 158, 11, 0.1)",
    border: "1px solid rgba(245, 158, 11, 0.2)",
    color: "#f59e0b",
    padding: "0.5rem 1rem",
    borderRadius: "8px",
    textDecoration: "none",
    fontSize: "0.9rem",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
    transition: "all 0.2s",
  },
  adminActiveBtn: {
    background: "#f59e0b",
    color: "#000",
    padding: "0.5rem 1rem",
    borderRadius: "8px",
    textDecoration: "none",
    fontSize: "0.9rem",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
  },
  logoutBtn: {
    background: "none",
    border: "none",
    color: "#ef4444",
    cursor: "pointer",
    fontSize: "0.95rem",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
  },
  loginBtn: {
    background: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "#e5e7eb",
    padding: "0.5rem 1rem",
    borderRadius: "8px",
    textDecoration: "none",
    fontSize: "0.9rem",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: "0.4rem",
    transition: "all 0.2s",
  },
  mobileToggle: {
    display: "none",
    background: "none",
    border: "none",
    color: "#fff",
    cursor: "pointer",
  },
  mobileDrawer: {
    position: "absolute" as const,
    top: "70px",
    left: 0,
    width: "100%",
    background: "#12141c",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column" as const,
    gap: "1.25rem",
  },
  mobileLink: {
    color: "#9ca3af",
    textDecoration: "none",
    fontSize: "1.1rem",
    fontWeight: 500,
  },
  mobileDivider: {
    height: "1px",
    background: "rgba(255, 255, 255, 0.05)",
  },
  mobileAdminLink: {
    color: "#f59e0b",
    textDecoration: "none",
    fontSize: "1.1rem",
    fontWeight: 600,
  },
  mobileLogoutBtn: {
    background: "none",
    border: "none",
    color: "#ef4444",
    textAlign: "left" as const,
    fontSize: "1.1rem",
    fontWeight: 600,
    cursor: "pointer",
  },
  mobileLoginLink: {
    color: "#e5e7eb",
    textDecoration: "none",
    fontSize: "1.1rem",
    fontWeight: 600,
  },
};

// Add responsive media query logic
if (typeof window !== "undefined") {
  const styleEl = document.createElement("style");
  styleEl.innerHTML = `
    @media (max-width: 768px) {
      nav div[style*="display: flex"] {
        display: none !important;
      }
      nav button[style*="display: none"] {
        display: block !important;
      }
    }
  `;
  document.head.appendChild(styleEl);
}
