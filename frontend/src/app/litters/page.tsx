"use client";

import { useEffect, useState } from "react";
import { littersApi, breedersApi, uploadApi } from "@/lib/api";
import { Layers, ShieldAlert, X, Edit2, Upload, AlertCircle } from "lucide-react";

export default function LittersList() {
  const [litters, setLitters] = useState<any[]>([]);
  const [breeders, setBreeders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Detail Modal & Edit State
  const [selectedLitter, setSelectedLitter] = useState<any | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Edit fields
  const [batchName, setBatchName] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [status, setStatus] = useState("อนุบาล");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([littersApi.list(), breedersApi.list()])
      .then(([littersData, breedersData]) => {
        setLitters(littersData);
        setBreeders(breedersData);
      })
      .catch((err) => console.error("Error loading data:", err))
      .finally(() => setLoading(false));

    if (typeof window !== "undefined") {
      setIsAdmin(!!localStorage.getItem("admin_token"));
    }
  }, []);

  const handleOpenDetail = (litter: any) => {
    setSelectedLitter(litter);
    setBatchName(litter.batchName);
    setFatherName(litter.fatherName || "");
    setMotherName(litter.motherName || "");
    setBirthDate(litter.birthDate || "");
    setQuantity(litter.quantity || 1);
    setStatus(litter.status || "อนุบาล");
    setImageUrl(litter.imageUrl || "");
    setError("");
    setEditMode(false);
    setShowDetailModal(true);
  };

  const handleCloseDetail = () => {
    setShowDetailModal(false);
    setSelectedLitter(null);
    setEditMode(false);
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    if (!batchName.trim()) {
      setError("กรุณากรอกชื่อคอกลูกไก่");
      setSaving(false);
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
      await littersApi.update(selectedLitter.id, payload);
      const updatedList = await littersApi.list();
      setLitters(updatedList);
      setSelectedLitter({ ...selectedLitter, ...payload });
      setEditMode(false);
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>กำลังโหลดข้อมูลคอกลูกไก่...</p>
      </div>
    );
  }

  return (
    <div className="container" style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}><Layers style={styles.titleIcon} /> คอกลูกไก่ชน</h1>
        <p style={styles.subtitle}>บันทึกสายพันธุ์ คอกลูกไก่ในฟาร์มที่กำลังเจริญเติบโต</p>
      </div>

      {litters.length === 0 ? (
        <div className="card" style={styles.emptyCard}>
          <ShieldAlert size={32} color="#6b7280" />
          <p>ไม่พบข้อมูลคอกลูกไก่ในขณะนี้</p>
        </div>
      ) : (
        <div className="grid grid-cols-3">
          {litters.map((litter) => (
            <div key={litter.id} className="card" style={{ ...styles.litterCard, cursor: "pointer" }} onClick={() => handleOpenDetail(litter)} title="คลิกเพื่อดูรายละเอียด">
              <div style={styles.imageWrapper}>
                <img 
                  src={litter.imageUrl || "https://images.unsplash.com/photo-1604848698030-c434ba08ece1?w=500"} 
                  alt={litter.batchName} 
                  style={styles.litterImg}
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1604848698030-c434ba08ece1?w=500";
                  }}
                />
                <span className="badge badge-warning" style={styles.litterBadge}>
                  {litter.status}
                </span>
              </div>
              <div style={styles.litterInfo}>
                <h3 style={styles.litterTitle}>{litter.batchName}</h3>
                
                <div style={styles.litterDetails}>
                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>พ่อพันธุ์:</span>
                    <span style={styles.detailVal}>{litter.fatherName}</span>
                  </div>
                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>แม่พันธุ์:</span>
                    <span style={styles.detailVal}>{litter.motherName}</span>
                  </div>
                </div>

                <div style={styles.litterFooter}>
                  <span style={styles.litterQty}>จำนวน: {litter.quantity} ตัว</span>
                  <span style={styles.litterDate}>เกิดวันที่: {litter.birthDate}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail & Edit Modal */}
      {showDetailModal && selectedLitter && (
        <div style={styles.modalOverlay}>
          <div className="card" style={styles.modalCard}>
            <div style={styles.modalHeader}>
              <h3>{editMode ? "แก้ไขข้อมูลคอกลูกไก่ชน" : "รายละเอียดคอกลูกไก่ชน"}</h3>
              <button onClick={handleCloseDetail} style={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div style={styles.errorAlert}>
                <AlertCircle size={16} />
                <span>{error}</span>
              </div>
            )}

            {!editMode ? (
              <div style={styles.detailLayout}>
                <div style={styles.detailImgWrapper}>
                  <img 
                    src={selectedLitter.imageUrl || "https://images.unsplash.com/photo-1604848698030-c434ba08ece1?w=600"} 
                    alt={selectedLitter.batchName} 
                    style={styles.detailImg} 
                  />
                </div>
                <div style={styles.detailFields}>
                  <div style={styles.detailField}>
                    <span style={styles.modalDetailLabel}>ชื่อคอก / แบตช์:</span>
                    <strong style={{ color: "#fff", fontSize: "1.1rem" }}>{selectedLitter.batchName}</strong>
                  </div>
                  <div style={styles.detailField}>
                    <span style={styles.modalDetailLabel}>พ่อพันธุ์:</span>
                    <span style={{ color: "#e5e7eb" }}>{selectedLitter.fatherName || "-"}</span>
                  </div>
                  <div style={styles.detailField}>
                    <span style={styles.modalDetailLabel}>แม่พันธุ์:</span>
                    <span style={{ color: "#e5e7eb" }}>{selectedLitter.motherName || "-"}</span>
                  </div>
                  <div style={styles.detailField}>
                    <span style={styles.modalDetailLabel}>วันที่ฟัก/เกิด:</span>
                    <span style={{ color: "#e5e7eb" }}>{selectedLitter.birthDate || "-"}</span>
                  </div>
                  <div style={styles.detailField}>
                    <span style={styles.modalDetailLabel}>จำนวนลูกไก่:</span>
                    <span style={{ color: "#f59e0b", fontWeight: 700 }}>{selectedLitter.quantity} ตัว</span>
                  </div>
                  <div style={styles.detailField}>
                    <span style={styles.modalDetailLabel}>สถานะคอก:</span>
                    <span className="badge badge-warning" style={{ fontSize: "0.75rem" }}>{selectedLitter.status}</span>
                  </div>

                  {isAdmin && (
                    <button onClick={() => setEditMode(true)} className="btn btn-primary" style={{ marginTop: "1rem", width: "100%" }}>
                      <Edit2 size={16} /> แก้ไขข้อมูลคอก (แอดมิน)
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdateSubmit} style={styles.modalForm}>
                <div className="form-group">
                  <label className="form-label">ชื่อคอกลูกไก่ชน *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={batchName}
                    onChange={(e) => setBatchName(e.target.value)}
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
                      {breeders.filter(b => b.type === "พ่อพันธุ์").map(f => (
                        <option key={f.id} value={f.name}>{f.name}</option>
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
                      {breeders.filter(b => b.type === "แม่พันธุ์").map(m => (
                        <option key={m.id} value={m.name}>{m.name}</option>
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
                    <label className="form-label">วันที่ฟัก/เกิด *</label>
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
                    <label className="form-label">รูปคอกลูกไก่ชน</label>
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
                  <button type="button" onClick={() => setEditMode(false)} className="btn btn-secondary">
                    ย้อนกลับ
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    paddingTop: "2.5rem",
    paddingBottom: "5rem",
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
    marginBottom: "2.5rem",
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
  },
  litterCard: {
    padding: 0,
    overflow: "hidden" as const,
  },
  imageWrapper: {
    position: "relative" as const,
    height: "220px",
    background: "#191c26",
  },
  litterImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover" as const,
  },
  litterBadge: {
    position: "absolute" as const,
    top: "10px",
    left: "10px",
    color: "#000",
    fontWeight: 700,
  },
  litterInfo: {
    padding: "1.25rem",
  },
  litterTitle: {
    fontSize: "1.2rem",
    fontWeight: 700,
    marginBottom: "0.75rem",
  },
  litterDetails: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "0.4rem",
    marginBottom: "1rem",
    background: "rgba(0, 0, 0, 0.2)",
    padding: "0.75rem",
    borderRadius: "8px",
  },
  detailRow: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.85rem",
  },
  detailLabel: {
    color: "#9ca3af",
  },
  detailVal: {
    color: "#fff",
    fontWeight: 600,
  },
  litterFooter: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "0.8rem",
    color: "#6b7280",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    paddingTop: "0.75rem",
  },
  litterQty: {
    fontWeight: 600,
    color: "#f59e0b",
  },
  litterDate: {},
  modalOverlay: {
    position: "fixed" as const,
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    background: "rgba(0, 0, 0, 0.7)",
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
    maxHeight: "90vh",
    overflowY: "auto" as const,
    background: "var(--glass-bg)",
    border: "1px solid var(--glass-border)",
    borderRadius: "16px",
    boxShadow: "var(--glass-shadow)",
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
  detailLayout: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "1.5rem",
  },
  detailImgWrapper: {
    width: "100%",
    height: "320px",
    borderRadius: "12px",
    overflow: "hidden" as const,
    background: "#191c26",
  },
  detailImg: {
    width: "100%",
    height: "100%",
    objectFit: "contain" as const,
  },
  detailFields: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "0.75rem",
  },
  detailField: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    borderBottom: "1px solid rgba(255, 255, 255, 0.03)",
    paddingBottom: "0.5rem",
  },
  modalDetailLabel: {
    fontSize: "0.9rem",
    color: "#9ca3af",
    minWidth: "100px",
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
