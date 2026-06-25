"use client";

import { useEffect, useState } from "react";
import { configApi, uploadApi } from "@/lib/api";
import { useTheme } from "@/components/ThemeProvider";
import { Settings, Save, AlertCircle, CheckCircle, RefreshCw, Palette, Upload } from "lucide-react";

export default function AdminConfig() {
  const { refreshConfig } = useTheme();
  
  // Text configurations
  const [websiteName, setWebsiteName] = useState("");
  const [footerText, setFooterText] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  
  // Custom styling configurations
  const [themeColor, setThemeColor] = useState("#f59e0b");
  const [themeColorHover, setThemeColorHover] = useState("#d97706");
  const [backgroundColor, setBackgroundColor] = useState("#0a0b0d");
  const [cardColor, setCardColor] = useState("#12141c");
  const [backgroundImageUrl, setBackgroundImageUrl] = useState("");
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    configApi.get()
      .then((data) => {
        setWebsiteName(data.websiteName || "ธรรศศรัณย์ฟาร์ม");
        setFooterText(data.footerText || "Copyright 2026 @ ธรรศศรัณย์ฟาร์ม");
        setLogoUrl(data.logoUrl || "");
        setHeroImageUrl(data.heroImageUrl || "");
        setThemeColor(data.themeColor || "#f59e0b");
        setThemeColorHover(data.themeColorHover || "#d97706");
        setBackgroundColor(data.backgroundColor || "#0a0b0d");
        setCardColor(data.cardColor || "#12141c");
        setBackgroundImageUrl(data.backgroundImageUrl || "");
      })
      .catch((err) => console.error("Error loading config:", err))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      await configApi.update({
        websiteName,
        footerText,
        logoUrl,
        heroImageUrl,
        themeColor,
        themeColorHover,
        backgroundColor,
        cardColor,
        backgroundImageUrl,
      });
      
      // Update global context styles immediately
      refreshConfig();
      setSuccess("บันทึกการตั้งค่าระบบและธีมสีใหม่เรียบร้อยแล้ว! หน้าเว็บหลักถูกอัปเดตแล้ว");
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = () => {
    if (confirm("คุณต้องการรีเซ็ตสีและธีมกลับเป็นค่าเริ่มต้นใช่หรือไม่?")) {
      setThemeColor("#f59e0b");
      setThemeColorHover("#d97706");
      setBackgroundColor("#0a0b0d");
      setCardColor("#12141c");
      setBackgroundImageUrl("");
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>กำลังโหลดการตั้งค่าระบบ...</p>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: "800px" }}>
      <div style={styles.header}>
        <h1 style={styles.title}><Settings size={28} color="#f59e0b" /> ตั้งค่าระบบและการแสดงผล</h1>
        <p style={styles.subtitle}>แก้ไขข้อมูลของฟาร์ม ตั้งค่าภาพลักษณ์ แบล็กกราวด์ โลโก้ และสีประจำเว็บไซต์ (Accent Theme Color)</p>
      </div>

      {error && (
        <div style={styles.errorAlert}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div style={styles.successAlert}>
          <CheckCircle size={18} />
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.formContainer}>
        <div className="grid grid-cols-2" style={{ gap: "2rem", alignItems: "start" }}>
          
          {/* Left Column: Text & Logo config */}
          <div className="card" style={{ flex: 1 }}>
            <h3 style={styles.sectionTitle}>ข้อมูลเว็บไซต์เบื้องต้น</h3>
            
            <div className="form-group">
              <label className="form-label">ชื่อฟาร์ม / ชื่อเว็บไซต์ *</label>
              <input
                type="text"
                className="form-control"
                value={websiteName}
                onChange={(e) => setWebsiteName(e.target.value)}
                placeholder="เช่น ธรรศศรัณย์ฟาร์ม"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">ลิงก์รูปภาพโลโก้ (Logo URL)</label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  type="text"
                  className="form-control"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="URL รูปภาพ หรือเลือกไฟล์"
                  style={{ flex: 1 }}
                />
                <label className="btn btn-secondary" style={{ display: "flex", alignItems: "center", gap: "0.3rem", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <Upload size={14} /> อัปโหลด
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          const formData = new FormData();
                          formData.append("image", file);
                          const res = await uploadApi.uploadImage(formData);
                          if (res && res.url) {
                            setLogoUrl(res.url);
                          }
                        } catch (err: any) {
                          alert(err.message || "เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ");
                        }
                      }
                    }}
                  />
                </label>
              </div>
              {logoUrl && (
                <div style={styles.logoPreviewContainer}>
                  <span style={styles.previewLabel}>ตัวอย่างโลโก้:</span>
                  <img src={logoUrl} alt="Logo" style={styles.logoPreview} onError={(e) => e.currentTarget.style.display = 'none'} />
                </div>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">รูปภาพแบนเนอร์ยินดีต้อนรับหน้าแรก (Hero Banner Image)</label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  type="text"
                  className="form-control"
                  value={heroImageUrl}
                  onChange={(e) => setHeroImageUrl(e.target.value)}
                  placeholder="URL รูปภาพ หรือเลือกไฟล์"
                  style={{ flex: 1 }}
                />
                <label className="btn btn-secondary" style={{ display: "flex", alignItems: "center", gap: "0.3rem", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <Upload size={14} /> อัปโหลด
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          const formData = new FormData();
                          formData.append("image", file);
                          const res = await uploadApi.uploadImage(formData);
                          if (res && res.url) {
                            setHeroImageUrl(res.url);
                          }
                        } catch (err: any) {
                          alert(err.message || "เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ");
                        }
                      }
                    }}
                  />
                </label>
              </div>
              {heroImageUrl && (
                <div style={styles.logoPreviewContainer}>
                  <span style={styles.previewLabel}>ตัวอย่างแบนเนอร์:</span>
                  <img src={heroImageUrl} alt="Hero Banner" style={{ ...styles.logoPreview, borderRadius: "6px", width: "120px", height: "50px", border: "1px solid var(--accent, #f59e0b)" }} onError={(e) => e.currentTarget.style.display = 'none'} />
                </div>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">ข้อความลิขสิทธิ์ด้านล่าง (Footer Text) *</label>
              <input
                type="text"
                className="form-control"
                value={footerText}
                onChange={(e) => setFooterText(e.target.value)}
                placeholder="เช่น Copyright 2026 @ ธรรศศรัณย์ฟาร์ม"
                required
              />
            </div>
          </div>

          {/* Right Column: Theme Color & Styling config */}
          <div className="card" style={{ flex: 1 }}>
            <div style={styles.sectionHeader}>
              <h3 style={styles.sectionTitle}><Palette size={18} color="#f59e0b" /> ปรับแต่งสีและธีมแบล็กกราวด์</h3>
              <button 
                type="button" 
                onClick={handleResetToDefault} 
                style={styles.resetBtn} 
                title="รีเซ็ตเป็นค่าเริ่มต้น"
              >
                <RefreshCw size={14} /> รีเซ็ตสี
              </button>
            </div>

            <div style={styles.colorRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">สีหลักของเว็บ (Accent Color)</label>
                <div style={styles.colorPickerContainer}>
                  <input
                    type="color"
                    value={themeColor}
                    onChange={(e) => setThemeColor(e.target.value)}
                    style={styles.colorPicker}
                  />
                  <input
                    type="text"
                    className="form-control"
                    style={styles.colorText}
                    value={themeColor}
                    onChange={(e) => setThemeColor(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">สีปุ่มขณะเมาส์ชี้ (Hover Color)</label>
                <div style={styles.colorPickerContainer}>
                  <input
                    type="color"
                    value={themeColorHover}
                    onChange={(e) => setThemeColorHover(e.target.value)}
                    style={styles.colorPicker}
                  />
                  <input
                    type="text"
                    className="form-control"
                    style={styles.colorText}
                    value={themeColorHover}
                    onChange={(e) => setThemeColorHover(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div style={styles.colorRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">สีพื้นหลังเว็บบอร์ด (Background)</label>
                <div style={styles.colorPickerContainer}>
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    style={styles.colorPicker}
                  />
                  <input
                    type="text"
                    className="form-control"
                    style={styles.colorText}
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label className="form-label">สีกล่องการ์ด / เมนู (Card Color)</label>
                <div style={styles.colorPickerContainer}>
                  <input
                    type="color"
                    value={cardColor}
                    onChange={(e) => setCardColor(e.target.value)}
                    style={styles.colorPicker}
                  />
                  <input
                    type="text"
                    className="form-control"
                    style={styles.colorText}
                    value={cardColor}
                    onChange={(e) => setCardColor(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">ลิงก์รูปภาพพื้นหลังเว็บ (Background Image URL)</label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <input
                  type="text"
                  className="form-control"
                  value={backgroundImageUrl}
                  onChange={(e) => setBackgroundImageUrl(e.target.value)}
                  placeholder="เช่น https://example.com/bg.jpg หรือเลือกไฟล์"
                  style={{ flex: 1 }}
                />
                <label className="btn btn-secondary" style={{ display: "flex", alignItems: "center", gap: "0.3rem", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <Upload size={14} /> อัปโหลด
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        try {
                          const formData = new FormData();
                          formData.append("image", file);
                          const res = await uploadApi.uploadImage(formData);
                          if (res && res.url) {
                            setBackgroundImageUrl(res.url);
                          }
                        } catch (err: any) {
                          alert(err.message || "เกิดข้อผิดพลาดในการอัปโหลดรูปภาพ");
                        }
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

        </div>

        <button type="submit" className="btn btn-primary" style={styles.saveBtn} disabled={saving}>
          <Save size={18} /> {saving ? "กำลังบันทึกการตั้งค่า..." : "บันทึกและปรับแต่งสีเว็บทั้งหมด"}
        </button>
      </form>
    </div>
  );
}

const styles = {
  header: {
    marginBottom: "2rem",
  },
  title: {
    fontSize: "2rem",
    fontWeight: 800,
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  subtitle: {
    fontSize: "0.95rem",
    color: "#9ca3af",
    marginTop: "0.25rem",
  },
  sectionHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.25rem",
  },
  sectionTitle: {
    fontSize: "1.1rem",
    fontWeight: 700,
    marginBottom: "1.25rem",
    color: "#fff",
  },
  resetBtn: {
    background: "none",
    border: "none",
    color: "#ef4444",
    cursor: "pointer",
    fontSize: "0.8rem",
    fontWeight: 600,
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
  },
  formContainer: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "2rem",
  },
  colorRow: {
    display: "flex",
    gap: "1rem",
  },
  colorPickerContainer: {
    display: "flex",
    gap: "0.5rem",
    alignItems: "center",
  },
  colorPicker: {
    border: "1px solid rgba(255, 255, 255, 0.1)",
    background: "none",
    width: "48px",
    height: "40px",
    cursor: "pointer",
    borderRadius: "8px",
    padding: 0,
  },
  colorText: {
    flex: 1,
    fontFamily: "monospace",
    textTransform: "uppercase" as const,
  },
  saveBtn: {
    width: "100%",
    padding: "0.85rem",
    fontSize: "1rem",
  },
  logoPreviewContainer: {
    display: "flex",
    alignItems: "center",
    gap: "1rem",
    marginTop: "0.75rem",
    padding: "0.5rem 0.75rem",
    background: "rgba(0, 0, 0, 0.2)",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.03)",
  },
  previewLabel: {
    fontSize: "0.8rem",
    color: "#6b7280",
  },
  logoPreview: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    objectFit: "cover" as const,
    border: "1px solid #f59e0b",
  },
  loadingContainer: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    justifyContent: "center",
    minHeight: "40vh",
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
  successAlert: {
    background: "rgba(16, 185, 129, 0.15)",
    border: "1px solid rgba(16, 185, 129, 0.25)",
    color: "#10b981",
    padding: "0.75rem 1rem",
    borderRadius: "10px",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.875rem",
    marginBottom: "1.5rem",
  },
};
