"use client";

import { useEffect, useState } from "react";
import { breedersApi, uploadApi } from "@/lib/api";
import { Award, Plus, Edit2, Trash2, X, AlertCircle, Upload } from "lucide-react";

export default function AdminBreeders() {
  const [breeders, setBreeders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState("");
  
  const [type, setType] = useState("พ่อพันธุ์");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [dob, setDob] = useState("");
  const [traits, setTraits] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState("อยู่ในฟาร์ม");
  const [error, setError] = useState("");

  useEffect(() => {
    loadBreeders();
  }, []);

  const loadBreeders = () => {
    setLoading(true);
    breedersApi.list()
      .then(setBreeders)
      .catch((err) => console.error("Error loading breeders:", err))
      .finally(() => setLoading(false));
  };

  const handleOpenCreate = () => {
    setModalMode("create");
    setType("พ่อพันธุ์");
    setName("");
    setCode("");
    setDob("");
    setTraits("");
    setImageUrl("");
    setStatus("อยู่ในฟาร์ม");
    setError("");
    setShowModal(true);
  };

  const handleOpenEdit = (breeder: any) => {
    setModalMode("edit");
    setEditingId(breeder.id);
    setType(breeder.type);
    setName(breeder.name);
    setCode(breeder.code || "");
    setDob(breeder.dob === "undefined" ? "" : (breeder.dob || ""));
    setTraits(breeder.traits || "");
    setImageUrl(breeder.imageUrl || "");
    setStatus(breeder.status || "อยู่ในฟาร์ม");
    setError("");
    setShowModal(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`คุณต้องการลบข้อมูลสายพันธุ์ "${name}" ใช่หรือไม่?`)) {
      try {
        await breedersApi.delete(id);
        loadBreeders();
      } catch (err: any) {
        alert(err.message || "เกิดข้อผิดพลาดในการลบข้อมูล");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("กรุณากรอกชื่อสายพันธุ์");
      return;
    }

    const payload = {
      type,
      name,
      code,
      dob: dob || "undefined",
      traits,
      imageUrl,
      status,
    };

    try {
      if (modalMode === "create") {
        await breedersApi.create(payload);
      } else {
        await breedersApi.update(editingId, payload);
      }
      setShowModal(false);
      loadBreeders();
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    }
  };

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}><Award size={28} color="#f59e0b" /> จัดการพ่อพันธุ์ - แม่พันธุ์หลัก</h1>
          <p style={styles.subtitle}>เพิ่ม แก้ไข หรือลบข้อมูลพ่อพันธุ์/แม่พันธุ์ สำหรับการขยายและปรับปรุงพันธุ์</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} /> เพิ่มสายพันธุ์ใหม่
        </button>
      </div>

      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>กำลังโหลดข้อมูลสายพันธุ์...</p>
        </div>
      ) : breeders.length === 0 ? (
        <div className="card" style={styles.emptyCard}>
          <AlertCircle size={32} color="#6b7280" />
          <p>ยังไม่มีข้อมูลพ่อพันธุ์/แม่พันธุ์ในระบบ</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: "8%" }}>รูปภาพ</th>
                <th style={{ width: "10%" }}>ประเภท</th>
                <th style={{ width: "18%" }}>ชื่อสายพันธุ์</th>
                <th style={{ width: "10%" }}>รหัสสายพันธุ์</th>
                <th style={{ width: "10%" }}>วันเกิด (DOB)</th>
                <th style={{ width: "22%" }}>ตำหนิ / ลักษณะเด่น</th>
                <th style={{ width: "10%" }}>สถานะ</th>
                <th style={{ width: "12%", textAlign: "center" }}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {breeders.map((breeder) => (
                <tr key={breeder.id} onClick={() => handleOpenEdit(breeder)} style={{ cursor: "pointer" }} title="คลิกเพื่อแก้ไขข้อมูล">
                  <td>
                    <img 
                      src={breeder.imageUrl || "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=100"} 
                      alt={breeder.name} 
                      style={styles.thumb}
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=100";
                      }}
                    />
                  </td>
                  <td>
                    <span style={styles.badge(breeder.type)}>
                      {breeder.type}
                    </span>
                  </td>
                  <td style={{ fontWeight: 600, color: "#fff" }}>{breeder.name}</td>
                  <td style={{ color: "#f59e0b", fontWeight: 600 }}>{breeder.code || "-"}</td>
                  <td style={{ color: "#9ca3af" }}>{breeder.dob === "undefined" ? "-" : breeder.dob}</td>
                  <td style={{ color: "#9ca3af", fontSize: "0.85rem" }}>{breeder.traits || "-"}</td>
                  <td style={{ color: "#9ca3af" }}>{breeder.status || "อยู่ในฟาร์ม"}</td>
                  <td>
                    <div style={styles.actionCell}>
                      <button onClick={(e) => { e.stopPropagation(); handleOpenEdit(breeder); }} className="btn btn-secondary" style={styles.actionBtn}>
                        <Edit2 size={12} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(breeder.id, breeder.name); }} className="btn btn-danger" style={styles.actionBtn}>
                        <Trash2 size={12} />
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
              <h3>{modalMode === "create" ? "เพิ่มสายพันธุ์ใหม่" : "แก้ไขข้อมูลสายพันธุ์"}</h3>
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

            <form onSubmit={handleSubmit} style={styles.modalForm}>
              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">ประเภทสายพันธุ์ *</label>
                  <select className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="พ่อพันธุ์">พ่อพันธุ์</option>
                    <option value="แม่พันธุ์">แม่พันธุ์</option>
                  </select>
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">รหัสสายพันธุ์ (Code)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="เช่น Blue007, แสงตะวัน440"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">ชื่อเรียกสายพันธุ์ *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น หงอคง(007), ป.วุฒิ"
                    required
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">วันเกิด (DOB)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    placeholder="เช่น YYYY-MM-DD หรือคำอธิบาย"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">รูปภาพแสดงสายพันธุ์ (Image URL)</label>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <input
                    type="text"
                    className="form-control"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="URL รูปภาพ หรือเลือกไฟล์เพื่ออัปโหลด"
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
                              setImageUrl(res.url);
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

              <div className="form-group">
                <label className="form-label">ตำหนิ / ประวัติของสายพันธุ์ / ลักษณะเด่น</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: "80px", resize: "vertical" }}
                  value={traits}
                  onChange={(e) => setTraits(e.target.value)}
                  placeholder="เช่น สีแดง แข้งเหลือง บันทึกคู่ชน หรือสายพ่อแม่ดั้งเดิม"
                />
              </div>

              <div className="form-group" style={{ marginBottom: "2rem" }}>
                <label className="form-label">สถานะของสายพันธุ์</label>
                <input
                  type="text"
                  className="form-control"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  placeholder="เช่น อยู่ในฟาร์ม, เสียชีวิต, ขายแล้ว"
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
  thumb: {
    width: "40px",
    height: "40px",
    borderRadius: "8px",
    objectFit: "cover" as const,
  },
  badge: (type: string) => ({
    display: "inline-block" as const,
    background: type === "พ่อพันธุ์" ? "rgba(245, 158, 11, 0.15)" : "rgba(16, 185, 129, 0.15)",
    color: type === "พ่อพันธุ์" ? "#f59e0b" : "#10b981",
    padding: "0.2rem 0.5rem",
    borderRadius: "6px",
    fontSize: "0.75rem",
    fontWeight: 700,
  }),
  actionCell: {
    display: "flex",
    gap: "0.4rem",
    justifyContent: "center",
  },
  actionBtn: {
    padding: "0.35rem 0.5rem",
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
  modalForm: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "0.25rem",
  },
  formRow: {
    display: "flex",
    gap: "1rem",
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
