"use client";

import { useEffect, useState } from "react";
import { coopsApi } from "@/lib/api";
import { Home, Plus, Edit2, Trash2, X, AlertCircle } from "lucide-react";

export default function AdminCoops() {
  const [coops, setCoops] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal / Form state
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadCoops();
  }, []);

  const loadCoops = () => {
    setLoading(true);
    coopsApi.list()
      .then(setCoops)
      .catch((err) => console.error("Error loading coops:", err))
      .finally(() => setLoading(false));
  };

  const handleOpenCreate = () => {
    setModalMode("create");
    setName("");
    setDescription("");
    setError("");
    setShowModal(true);
  };

  const handleOpenEdit = (coop: any) => {
    setModalMode("edit");
    setEditingId(coop.id);
    setName(coop.name);
    setDescription(coop.description);
    setError("");
    setShowModal(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`คุณต้องการลบกรง/สุ่ม "${name}" ใช่หรือไม่?`)) {
      try {
        await coopsApi.delete(id);
        loadCoops();
      } catch (err: any) {
        alert(err.message || "เกิดข้อผิดพลาดในการลบข้อมูล");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("กรุณากรอกชื่อกรง/สุ่ม");
      return;
    }

    try {
      if (modalMode === "create") {
        await coopsApi.create({ name, description });
      } else {
        await coopsApi.update(editingId, { name, description });
      }
      setShowModal(false);
      loadCoops();
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}><Home size={28} color="#f59e0b" /> จัดการกรงเลี้ยง / สุ่มไก่</h1>
          <p style={styles.subtitle}>เพิ่ม แก้ไข หรือลบข้อมูลกรงเลี้ยงสำหรับจัดหมวดหมู่ไก่ชนในฟาร์ม</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} /> เพิ่มกรงเลี้ยงใหม่
        </button>
      </div>

      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>กำลังโหลดข้อมูลกรงเลี้ยง...</p>
        </div>
      ) : coops.length === 0 ? (
        <div className="card" style={styles.emptyCard}>
          <AlertCircle size={32} color="#6b7280" />
          <p>ยังไม่มีข้อมูลกรงเลี้ยงในระบบ</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: "25%" }}>ชื่อกรงเลี้ยง / สุ่ม</th>
                <th style={{ width: "55%" }}>คำอธิบายรายละเอียด</th>
                <th style={{ width: "20%", textAlign: "center" }}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {coops.map((coop) => (
                <tr key={coop.id}>
                  <td style={{ fontWeight: 600, color: "#fff" }}>{coop.name}</td>
                  <td style={{ color: "#9ca3af" }}>{coop.description || "-"}</td>
                  <td>
                    <div style={styles.actionCell}>
                      <button 
                        onClick={() => handleOpenEdit(coop)} 
                        className="btn btn-secondary" 
                        style={styles.actionBtn}
                        title="แก้ไข"
                      >
                        <Edit2 size={14} /> แก้ไข
                      </button>
                      <button 
                        onClick={() => handleDelete(coop.id, coop.name)} 
                        className="btn btn-danger" 
                        style={styles.actionBtn}
                        title="ลบ"
                      >
                        <Trash2 size={14} /> ลบ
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
              <h3>{modalMode === "create" ? "เพิ่มกรงเลี้ยงใหม่" : "แก้ไขข้อมูลกรงเลี้ยง"}</h3>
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
                <label className="form-label">ชื่อกรงเลี้ยง / สุ่ม *</label>
                <input
                  type="text"
                  className="form-control"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="เช่น กรงพ่อพันธุ์หลัก, สุ่มอนุบาล 1"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: "2rem" }}>
                <label className="form-label">คำอธิบายรายละเอียด</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: "100px", resize: "vertical" }}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="รายละเอียดตำแหน่งกรงเลี้ยง หรือสายพันธุ์ที่อยู่อาศัยในกรงนี้"
                />
              </div>

              <div style={styles.modalFooter}>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
                  ยกเลิก
                </button>
                <button type="submit" className="btn btn-primary">
                  บันทึกข้อมูล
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
    gap: "0.5rem",
    justifyContent: "center",
  },
  actionBtn: {
    padding: "0.35rem 0.75rem",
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
    maxWidth: "500px",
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
