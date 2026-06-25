"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import { Shield, Lock, User, AlertCircle } from "lucide-react";

export default function Login() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // If already logged in, redirect to admin dashboard
    if (localStorage.getItem("admin_token")) {
      router.push("/admin/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await authApi.login({ username, password });
      localStorage.setItem("admin_token", res.token);
      localStorage.setItem("admin_user", JSON.stringify(res.admin));
      router.push("/admin/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message || "ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div className="card" style={styles.loginCard}>
        <div style={styles.header}>
          <div style={styles.iconContainer}>
            <Shield size={32} color="#f59e0b" />
          </div>
          <h1 style={styles.title}>ผู้ดูแลระบบฟาร์ม</h1>
          <p style={styles.subtitle}>กรุณาเข้าสู่ระบบเพื่อจัดการข้อมูลหลังบ้าน</p>
        </div>

        {error && (
          <div style={styles.errorAlert}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">ชื่อผู้ใช้งาน (Username)</label>
            <div style={styles.inputWrapper}>
              <User size={18} style={styles.inputIcon} />
              <input
                type="text"
                className="form-control"
                style={styles.inputControl}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="กรอกชื่อผู้ใช้งาน"
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: "2rem" }}>
            <label className="form-label">รหัสผ่าน (Password)</label>
            <div style={styles.inputWrapper}>
              <Lock size={18} style={styles.inputIcon} />
              <input
                type="password"
                className="form-control"
                style={styles.inputControl}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={styles.submitBtn}
            disabled={loading}
          >
            {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
          </button>
        </form>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    minHeight: "calc(100vh - 140px)", // viewport minus header/footer heights
    padding: "2rem 1rem",
  },
  loginCard: {
    maxWidth: "400px",
    width: "100%",
    padding: "2.5rem 2rem",
  },
  header: {
    textAlign: "center" as const,
    marginBottom: "2rem",
  },
  iconContainer: {
    width: "60px",
    height: "60px",
    borderRadius: "50%",
    background: "rgba(245, 158, 11, 0.1)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    margin: "0 auto 1rem auto",
    border: "1px solid rgba(245, 158, 11, 0.2)",
  },
  title: {
    fontSize: "1.6rem",
    fontWeight: 700,
  },
  subtitle: {
    fontSize: "0.85rem",
    color: "#9ca3af",
    marginTop: "0.25rem",
  },
  errorAlert: {
    background: "rgba(239, 68, 68, 0.15)",
    border: "1px solid rgba(239, 68, 68, 0.25)",
    color: "#ef4444",
    padding: "0.75rem 1rem",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.875rem",
    marginBottom: "1.5rem",
  },
  inputWrapper: {
    position: "relative" as const,
    display: "flex",
    alignItems: "center",
  },
  inputIcon: {
    position: "absolute" as const,
    left: "12px",
    color: "#6b7280",
  },
  inputControl: {
    paddingLeft: "2.5rem",
  },
  submitBtn: {
    width: "100%",
    padding: "0.85rem",
    fontSize: "1rem",
  },
};
