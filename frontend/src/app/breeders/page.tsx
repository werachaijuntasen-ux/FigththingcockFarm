"use client";

import { useEffect, useState } from "react";
import { breedersApi, uploadApi } from "@/lib/api";
import { Award, ShieldAlert, X, Edit2, Upload, AlertCircle } from "lucide-react";

export default function BreedersList() {
  const [breeders, setBreeders] = useState<any[]>([]);
  const [filteredBreeders, setFilteredBreeders] = useState<any[]>([]);
  const [filterType, setFilterType] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Modal & Edit State
  const [selectedBreeder, setSelectedBreeder] = useState<any | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // Edit Form Fields State
  const [type, setType] = useState("พ่อพันธุ์");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [dob, setDob] = useState("");
  const [traits, setTraits] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [status, setStatus] = useState("อยู่ในฟาร์ม");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    breedersApi.list()
      .then((data) => {
        setBreeders(data);
        setFilteredBreeders(data);
      })
      .catch((err) => console.error("Error loading breeders:", err))
      .finally(() => setLoading(false));

    if (typeof window !== "undefined") {
      setIsAdmin(!!localStorage.getItem("admin_token"));
    }
  }, []);

  const handleOpenDetail = (breeder: any) => {
    setSelectedBreeder(breeder);
    setType(breeder.type);
    setName(breeder.name);
    setCode(breeder.code || "");
    setDob(breeder.dob === "undefined" ? "" : (breeder.dob || ""));
    setTraits(breeder.traits || "");
    setImageUrl(breeder.imageUrl || "");
    setStatus(breeder.status || "อยู่ในฟาร์ม");
    setError("");
    setEditMode(false);
    setShowDetailModal(true);
  };

  const handleCloseDetail = () => {
    setShowDetailModal(false);
    setSelectedBreeder(null);
    setEditMode(false);
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    if (!name.trim()) {
      setError("กรุณากรอกชื่อสายพันธุ์");
      setSaving(false);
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
      await breedersApi.update(selectedBreeder.id, payload);
      const updatedList = await breedersApi.list();
      setBreeders(updatedList);
      if (filterType === "all") {
        setFilteredBreeders(updatedList);
      } else {
        setFilteredBreeders(updatedList.filter((b: any) => b.type === filterType));
      }
      setSelectedBreeder({ ...selectedBreeder, ...payload });
      setEditMode(false);
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    } finally {
      setSaving(false);
    }
  };

  const handleFilterChange = (type: string) => {
    setFilterType(type);
    if (type === "all") {
      setFilteredBreeders(breeders);
    } else {
      setFilteredBreeders(breeders.filter((b: any) => b.type === type));
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <div style={styles.spinner}></div>
        <p>กำลังโหลดข้อมูลสายพันธุ์...</p>
      </div>
    );
  }

  return (
    <div className="container" style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}><Award style={styles.titleIcon} /> พ่อพันธุ์ - แม่พันธุ์ ไก่ชนสายพันธุ์แท้</h1>
        <p style={styles.subtitle}>สายพันธุ์แท้ คัดเกรดพรีเมียม ถ่ายทอดกรรมพันธุ์เก่งทุกคอก</p>
      </div>

      {/* Filter Tabs */}
      <div style={styles.filterBar}>
        <button 
          onClick={() => handleFilterChange("all")} 
          style={filterType === "all" ? styles.activeFilterTab : styles.filterTab}
        >
          ทั้งหมด ({breeders.length})
        </button>
        <button 
          onClick={() => handleFilterChange("พ่อพันธุ์")} 
          style={filterType === "พ่อพันธุ์" ? styles.activeFilterTab : styles.filterTab}
        >
          พ่อพันธุ์ ({breeders.filter(b => b.type === "พ่อพันธุ์").length})
        </button>
        <button 
          onClick={() => handleFilterChange("แม่พันธุ์")} 
          style={filterType === "แม่พันธุ์" ? styles.activeFilterTab : styles.filterTab}
        >
          แม่พันธุ์ ({breeders.filter(b => b.type === "แม่พันธุ์").length})
        </button>
      </div>

      {filteredBreeders.length === 0 ? (
        <div className="card" style={styles.emptyCard}>
          <ShieldAlert size={32} color="#6b7280" />
          <p>ไม่พบข้อมูลพ่อพันธุ์-แม่พันธุ์ประเภทนี้</p>
        </div>
      ) : (
        <div className="grid grid-cols-4">
          {filteredBreeders.map((breeder) => (
            <div key={breeder.id} className="card" style={{ ...styles.breederCard, cursor: "pointer" }} onClick={() => handleOpenDetail(breeder)} title="คลิกเพื่อดูรายละเอียด">
              <div style={styles.imageWrapper}>
                <img 
                  src={breeder.imageUrl || "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=500"} 
                  alt={breeder.name} 
                  style={styles.breederImg}
                  onError={(e) => {
                    e.currentTarget.src = "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=500";
                  }}
                />
                <span style={styles.breederBadge(breeder.type)}>
                  {breeder.type}
                </span>
              </div>
              <div style={styles.breederInfo}>
                <h3 style={styles.breederName}>{breeder.name}</h3>
                {breeder.code && <div style={styles.breederCode}>รหัส: {breeder.code}</div>}
                
                {breeder.dob && breeder.dob !== "undefined" && (
                  <div style={styles.dobLabel}>วันเกิด: {breeder.dob}</div>
                )}
                
                <p style={styles.breederTraits}>{breeder.traits}</p>
                {breeder.status && <div style={styles.statusLabel}>สถานะ: {breeder.status}</div>}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Detail & Edit Modal */}
      {showDetailModal && selectedBreeder && (
        <div style={styles.modalOverlay}>
          <div className="card" style={styles.modalCard}>
            <div style={styles.modalHeader}>
              <h3>{editMode ? "แก้ไขข้อมูลสายพันธุ์" : "รายละเอียดสายพันธุ์"}</h3>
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
                    src={selectedBreeder.imageUrl || "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=600"} 
                    alt={selectedBreeder.name} 
                    style={styles.detailImg} 
                  />
                </div>
                <div style={styles.detailFields}>
                  <div style={styles.detailField}>
                    <span style={styles.detailLabel}>ประเภท:</span>
                    <span style={styles.badge(selectedBreeder.type)}>{selectedBreeder.type}</span>
                  </div>
                  <div style={styles.detailField}>
                    <span style={styles.detailLabel}>ชื่อเรียก:</span>
                    <strong style={{ color: "#fff", fontSize: "1.1rem" }}>{selectedBreeder.name}</strong>
                  </div>
                  {selectedBreeder.code && (
                    <div style={styles.detailField}>
                      <span style={styles.detailLabel}>รหัสสายพันธุ์:</span>
                      <span style={{ color: "#f59e0b", fontWeight: 600 }}>{selectedBreeder.code}</span>
                    </div>
                  )}
                  {selectedBreeder.dob && selectedBreeder.dob !== "undefined" && (
                    <div style={styles.detailField}>
                      <span style={styles.detailLabel}>วันเกิด (DOB):</span>
                      <span style={{ color: "#e5e7eb" }}>{selectedBreeder.dob}</span>
                    </div>
                  )}
                  {selectedBreeder.status && (
                    <div style={styles.detailField}>
                      <span style={styles.detailLabel}>สถานะ:</span>
                      <span style={{ color: "#e5e7eb" }}>{selectedBreeder.status}</span>
                    </div>
                  )}
                  <div style={styles.detailFieldVertical}>
                    <span style={styles.detailLabel}>ประวัติ / ลักษณะเด่น:</span>
                    <p style={styles.detailTraitsText}>{selectedBreeder.traits || "-"}</p>
                  </div>

                  {isAdmin && (
                    <button onClick={() => setEditMode(true)} className="btn btn-primary" style={{ marginTop: "1rem", width: "100%" }}>
                      <Edit2 size={16} /> แก้ไขข้อมูล (แอดมิน)
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdateSubmit} style={styles.modalForm}>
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
  filterBar: {
    display: "flex",
    gap: "1rem",
    justifyContent: "center",
    marginBottom: "2.5rem",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
    paddingBottom: "1rem",
  },
  filterTab: {
    background: "none",
    border: "none",
    color: "#9ca3af",
    fontSize: "1rem",
    fontWeight: 500,
    padding: "0.5rem 1.25rem",
    cursor: "pointer",
    borderRadius: "8px",
    transition: "all 0.2s",
  },
  activeFilterTab: {
    background: "rgba(245, 158, 11, 0.15)",
    border: "none",
    color: "#f59e0b",
    fontSize: "1rem",
    fontWeight: 600,
    padding: "0.5rem 1.25rem",
    cursor: "pointer",
    borderRadius: "8px",
  },
  emptyCard: {
    display: "flex",
    flexDirection: "column" as const,
    alignItems: "center",
    padding: "3rem",
    color: "#6b7280",
    gap: "0.5rem",
  },
  breederCard: {
    padding: 0,
    overflow: "hidden" as const,
  },
  imageWrapper: {
    position: "relative" as const,
    height: "220px",
    background: "#191c26",
  },
  breederImg: {
    width: "100%",
    height: "100%",
    objectFit: "cover" as const,
  },
  breederBadge: (type: string) => ({
    position: "absolute" as const,
    top: "10px",
    left: "10px",
    background: type === "พ่อพันธุ์" ? "rgba(245, 158, 11, 0.9)" : "rgba(16, 185, 129, 0.9)",
    color: "#000",
    padding: "0.25rem 0.6rem",
    borderRadius: "6px",
    fontSize: "0.75rem",
    fontWeight: 700,
  }),
  breederInfo: {
    padding: "1.25rem",
  },
  breederName: {
    fontSize: "1.2rem",
    fontWeight: 700,
    marginBottom: "0.25rem",
  },
  breederCode: {
    fontSize: "0.85rem",
    color: "#f59e0b",
    fontWeight: 600,
    marginBottom: "0.4rem",
  },
  dobLabel: {
    fontSize: "0.8rem",
    color: "#9ca3af",
    marginBottom: "0.5rem",
  },
  breederTraits: {
    color: "#9ca3af",
    fontSize: "0.9rem",
    minHeight: "2.7em",
  },
  statusLabel: {
    fontSize: "0.8rem",
    color: "#6b7280",
    marginTop: "0.75rem",
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    paddingTop: "0.5rem",
  },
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
  detailFieldVertical: {
    display: "flex",
    flexDirection: "column" as const,
    gap: "0.4rem",
    paddingTop: "0.25rem",
  },
  detailLabel: {
    fontSize: "0.9rem",
    color: "#9ca3af",
    minWidth: "100px",
  },
  detailTraitsText: {
    color: "#e5e7eb",
    fontSize: "0.95rem",
    background: "rgba(0, 0, 0, 0.2)",
    padding: "0.75rem",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
    whiteSpace: "pre-line" as const,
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
