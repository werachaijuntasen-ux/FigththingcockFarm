"use client";

import { useEffect, useState } from "react";
import { littersApi, breedersApi, uploadApi } from "@/lib/api";
import { Layers, Plus, Edit2, Trash2, X, AlertCircle, Upload } from "lucide-react";

export default function AdminLitters() {
  const [litters, setLitters] = useState<any[]>([]);
  const [breeders, setBreeders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState("");
  
  const [batchName, setBatchName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState("อนุบาล");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    Promise.all([littersApi.list(), breedersApi.list()])
      .then(([littersData, breedersData]) => {
        setLitters(littersData);
        setBreeders(breedersData);
      })
      .catch((err) => console.error("Error loading litters data:", err))
      .finally(() => setLoading(false));
  };

  const handleOpenCreate = () => {
    setModalMode("create");
    setBatchName("");
    
    // Default to first father/mother if available
    const fathers = breeders.filter(b => b.type === "พ่อพันธุ์");
    const mothers = breeders.filter(b => b.type === "แม่พันธุ์");
    setFatherName(fathers.length > 0 ? fathers[0].name : "");
    setMotherName(mothers.length > 0 ? mothers[0].name : "");
    
    setBirthDate(new Date().toISOString().split('T')[0]); // today
    setQuantity(1);
    setStatus("อนุบาล");
    setImageUrl("");
    setError("");
    setShowModal(true);
  };

  const handleOpenEdit = (litter: any) => {
    setModalMode("edit");
    setEditingId(litter.id);
    setBatchName(litter.batchName);
    setFatherName(litter.fatherName || "");
    setMotherName(litter.motherName || "");
    setBirthDate(litter.birthDate || "");
    setQuantity(litter.quantity || 1);
    setStatus(litter.status || "อนุบาล");
    setImageUrl(litter.imageUrl || "");
    setError("");
    setShowModal(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`คุณต้องการลบคอกลูกไก่ "${name}" ใช่หรือไม่?`)) {
      try {
        await littersApi.delete(id);
        loadData();
      } catch (err: any) {
        alert(err.message || "เกิดข้อผิดพลาดในการลบข้อมูล");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!batchName.trim()) {
      setError("กรุณากรอกชื่อคอกลูกไก่");
      return;
    }

    const payload = {
      batchName,
      fatherName,
      motherName,
      birthDate,
      quantity: Number(quantity),
      status,
      imageUrl,
    };

    try {
      if (modalMode === "create") {
        await littersApi.create(payload);
      } else {
        await littersApi.update(editingId, payload);
      }
      setShowModal(false);
      loadData();
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    }
  };

  const fathers = breeders.filter((b) => b.type === "พ่อพันธุ์");
  const mothers = breeders.filter((b) => b.type === "แม่พันธุ์");

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}><Layers size={28} color="#f59e0b" /> บันทึกการเกิดไก่ชน</h1>
          <p style={styles.subtitle}>เพิ่ม แก้ไข หรือลบข้อมูลบันทึกการเกิดไก่ชนที่กำลังเพาะเลี้ยงในฟาร์ม</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} /> เพิ่มคอกลูกไก่ใหม่
        </button>
      </div>

      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>กำลังโหลดข้อมูลคอกลูกไก่...</p>
        </div>
      ) : litters.length === 0 ? (
        <div className="card" style={styles.emptyCard}>
          <AlertCircle size={32} color="#6b7280" />
          <p>ยังไม่มีข้อมูลคอกลูกไก่ในระบบ</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: "8%" }}>รูปภาพ</th>
                <th style={{ width: "20%" }}>ชื่อคอก / แบตช์</th>
                <th style={{ width: "20%" }}>พ่อพันธุ์</th>
                <th style={{ width: "20%" }}>แม่พันธุ์</th>
                <th style={{ width: "10%" }}>วันเกิด (Birth Date)</th>
                <th style={{ width: "8%" }}>จำนวน</th>
                <th style={{ width: "10%" }}>สถานะ</th>
                <th style={{ width: "12%", textAlign: "center" }}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {litters.map((litter) => (
                <tr key={litter.id} onClick={() => handleOpenEdit(litter)} style={{ cursor: "pointer" }} title="คลิกเพื่อแก้ไขข้อมูล">
                  <td>
                    <img 
                      src={litter.imageUrl || "https://images.unsplash.com/photo-1604848698030-c434ba08ece1?w=100"} 
                      alt={litter.batchName} 
                      style={styles.thumb}
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1604848698030-c434ba08ece1?w=100";
                      }}
                    />
                  </td>
                  <td style={{ fontWeight: 600, color: "#fff" }}>{litter.batchName}</td>
                  <td style={{ color: "#9ca3af" }}>{litter.fatherName || "-"}</td>
                  <td style={{ color: "#9ca3af" }}>{litter.motherName || "-"}</td>
                  <td style={{ color: "#9ca3af" }}>{litter.birthDate || "-"}</td>
                  <td style={{ fontWeight: 600, color: "#f59e0b" }}>{litter.quantity} ตัว</td>
                  <td>
                    <span className="badge badge-warning" style={{ fontSize: "0.7rem" }}>
                      {litter.status || "อนุบาล"}
                    </span>
                  </td>
                  <td>
                    <div style={styles.actionCell}>
                      <button onClick={(e) => { e.stopPropagation(); handleOpenEdit(litter); }} className="btn btn-secondary" style={styles.actionBtn}>
                        <Edit2 size={12} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(litter.id, litter.batchName); }} className="btn btn-danger" style={styles.actionBtn}>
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
              <h3>{modalMode === "create" ? "เพิ่มคอกลูกไก่ใหม่" : "แก้ไขข้อมูลคอกลูกไก่"}</h3>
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
              <div className="form-group">
                <label className="form-label">ชื่อคอกลูกไก่ชน *</label>
                <input
                  type="text"
                  className="form-control"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  placeholder="เช่น RD007กองโจร, Redปีกช่อง"
                  required
                />
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">พ่อพันธุ์ (Breeder Cock)</label>
                  <select 
                    className="form-control" 
                    value={fatherName} 
                    onChange={(e) => setFatherName(e.target.value)}
                  >
                    <option value="">-- เลือกพ่อพันธุ์ (หรือพิมพ์เอง) --</option>
                    {fathers.map(f => (
                      <option key={f.id} value={f.name}>{f.name} ({f.code || "ไม่มีรหัส"})</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="form-control"
                    style={{ marginTop: "0.5rem" }}
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="หรือพิมพ์ชื่อพ่อพันธุ์เอง"
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">แม่พันธุ์ (Breeder Hen)</label>
                  <select 
                    className="form-control" 
                    value={motherName} 
                    onChange={(e) => setMotherName(e.target.value)}
                  >
                    <option value="">-- เลือกแม่พันธุ์ (หรือพิมพ์เอง) --</option>
                    {mothers.map(m => (
                      <option key={m.id} value={m.name}>{m.name} ({m.code || "ไม่มีรหัส"})</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="form-control"
                    style={{ marginTop: "0.5rem" }}
                    value={motherName}
                    onChange={(e) => setMotherName(e.target.value)}
                    placeholder="หรือพิมพ์ชื่อแม่พันธุ์เอง"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">วันที่ฟัก/เกิด (Birth Date) *</label>
                  <input
                    type="date"
                    className="form-control"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">จำนวนลูกไก่ (ตัว) *</label>
                  <input
                    type="number"
                    className="form-control"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    required
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">สถานะคอก</label>
                  <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="อนุบาล">อนุบาล</option>
                    <option value="กำลังโต">กำลังโต</option>
                    <option value="ย้ายเข้ากรงแล้ว">ย้ายเข้ากรงแล้ว</option>
                    <option value="ขายแล้ว">ขายแล้วทั้งหมด</option>
                  </select>
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">ลิงก์รูปคอก (Image URL)</label>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input
                      type="text"
                      className="form-control"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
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
