"use client";

import { useEffect, useState } from "react";
import { newsApi } from "@/lib/api";
import { Newspaper, Plus, Edit2, Trash2, X, AlertCircle } from "lucide-react";

export default function AdminNews() {
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState("");
  
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadNews();
  }, []);

  const loadNews = () => {
    setLoading(true);
    newsApi.list()
      .then(setNews)
      .catch((err) => console.error("Error loading news:", err))
      .finally(() => setLoading(false));
  };

  const handleOpenCreate = () => {
    setModalMode("create");
    setTitle("");
    setContent("");
    setError("");
    setShowModal(true);
  };

  const handleOpenEdit = (item: any) => {
    setModalMode("edit");
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content || "");
    setError("");
    setShowModal(true);
  };

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`คุณต้องการลบประกาศข่าวสาร "${title}" ใช่หรือไม่?`)) {
      try {
        await newsApi.delete(id);
        loadNews();
      } catch (err: any) {
        alert(err.message || "เกิดข้อผิดพลาดในการลบข้อมูล");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("กรุณากรอกหัวข้อประกาศ");
      return;
    }

    try {
      if (modalMode === "create") {
        await newsApi.create({ title, content });
      } else {
        await newsApi.update(editingId, { title, content });
      }
      setShowModal(false);
      loadNews();
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}><Newspaper size={28} color="#f59e0b" /> จัดการข่าวสารและประกาศฟาร์ม</h1>
          <p style={styles.subtitle}>เพิ่ม แก้ไข หรือลบข้อมูลข่าวสารความเคลื่อนไหว ประกาศขาย หรือโปรแกรมวัคซีน</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} /> เขียนประกาศใหม่
        </button>
      </div>

      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>กำลังโหลดข่าวสาร...</p>
        </div>
      ) : news.length === 0 ? (
        <div className="card" style={styles.emptyCard}>
          <AlertCircle size={32} color="#6b7280" />
          <p>ยังไม่มีข้อมูลประกาศข่าวสารในระบบ</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: "15%" }}>วันที่ประกาศ</th>
                <th style={{ width: "25%" }}>หัวข้อประกาศ</th>
                <th style={{ width: "48%" }}>รายละเอียดเนื้อหา</th>
                <th style={{ width: "12%", textAlign: "center" }}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {news.map((item) => (
                <tr key={item.id}>
                  <td style={{ color: "#9ca3af", fontSize: "0.85rem" }}>
                    {new Date(item.date).toLocaleDateString("th-TH", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit"
                    })} น.
                  </td>
                  <td style={{ fontWeight: 600, color: "#fff" }}>{item.title}</td>
                  <td style={{ color: "#9ca3af", fontSize: "0.85rem", whiteSpace: "pre-line" as const }}>
                    {item.content.length > 150 ? item.content.slice(0, 150) + "..." : item.content}
                  </td>
                  <td>
                    <div style={styles.actionCell}>
                      <button onClick={() => handleOpenEdit(item)} className="btn btn-secondary" style={styles.actionBtn}>
                        <Edit2 size={12} /> Edit
                      </button>
                      <button onClick={() => handleDelete(item.id, item.title)} className="btn btn-danger" style={styles.actionBtn}>
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Form Modal */}
      {showModal && (
        <div style={styles.modalOverlay}>
          <div className="card" style={styles.modalCard}>
            <div style={styles.modalHeader}>
              <h3>{modalMode === "create" ? "เขียนประกาศข่าวสารใหม่" : "แก้ไขข้อมูลประกาศ"}</h3>
              <button onClick={() => setShowModal(false)} style={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>
            
            {error && (
              <div style={styles.errorAlert}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">หัวข้อเรื่อง / หัวข้อประกาศ *</label>
                <input
                  type="text"
                  className="form-control"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="เช่น ประกาศทำวัคซีนประจำเดือนมกราคม, นำเข้าพ่อพันธุ์ใหม่"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: "2rem" }}>
                <label className="form-label">เนื้อหาความเคลื่อนไหว / ข้อมูลประกาศ *</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: "200px", resize: "vertical" }}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="กรอกรายละเอียดข่าวสาร เช่น วันเวลา รายละเอียดพ่อพันธุ์ที่นำเข้า ข้อมูลสายคู่แม่ เป็นต้น"
                  required
                />
              </div>

              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  ยกเลิก
                </button>
                <button type="submit" className="btn btn-primary">
                  เผยแพร่ประกาศ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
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
  emptyCard: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    padding: "3rem",
    color: "#6b7280",
    gap: "0.5rem",
  },
  actionCell: {
    display: "flex",
    gap: "0.4rem",
    justifyContent: "center",
  },
  actionBtn: {
    padding: "0.35rem 0.5rem",
    fontSize: "0.8rem",
  },
  modalOverlay: {
    position: "fixed" as const,
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0, 0, 0, 0.6)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1000,
    padding: "1rem",
  },
  modalCard: {
    maxWidth: "600px",
    width: "100%",
    padding: "2rem",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1.5rem",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
    paddingBottom: "0.75rem",
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "#9ca3af",
    cursor: "pointer",
  },
  modalFooter: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "1rem",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    paddingTop: "1rem",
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
    fontSize: "0.85rem",
    marginBottom: "1.25rem",
  },
};
