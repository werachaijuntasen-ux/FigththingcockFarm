"use client";

import { useEffect, useState } from "react";
import { chickensApi, coopsApi, breedersApi, uploadApi } from "@/lib/api";
import { Users, Plus, Edit2, Trash2, X, AlertCircle, Search, Filter, Upload, ArrowUpDown, ArrowUp, ArrowDown } from "lucide-react";

const calculateAge = (dobString: string) => {
  if (!dobString || dobString === "undefined" || dobString.trim() === "" || dobString === "-") {
    return "-";
  }

  // Parse YYYY-MM-DD
  const birthDate = new Date(dobString);
  if (isNaN(birthDate.getTime())) {
    return dobString; // Return as-is if it's text (e.g. "ประมาณ 5 เดือน")
  }

  const today = new Date();
  
  // Calculate difference in months and years
  let years = today.getFullYear() - birthDate.getFullYear();
  let months = today.getMonth() - birthDate.getMonth();
  let days = today.getDate() - birthDate.getDate();

  if (days < 0) {
    months -= 1;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  if (years > 0) {
    return `${years} ปี ${months} เดือน`;
  } else if (months > 0) {
    return `${months} เดือน`;
  } else {
    // calculate days
    const diffTime = Math.abs(today.getTime() - birthDate.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return `${diffDays} วัน`;
  }
};

export default function AdminChickens() {
  const [chickens, setChickens] = useState<any[]>([]);
  const [coops, setCoops] = useState<any[]>([]);
  const [breeders, setBreeders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters State
  const [search, setSearch] = useState("");
  const [filterCoop, setFilterCoop] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSex, setFilterSex] = useState("all");

  // Sorting State
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");

  // Form State
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingId, setEditingId] = useState("");
  
  const [name, setName] = useState("");
  const [tagColor, setTagColor] = useState("");
  const [tagNumber, setTagNumber] = useState("");
  const [dob, setDob] = useState("");
  const [sex, setSex] = useState("ไม่ระบุ");
  const [coopId, setCoopId] = useState("");
  const [status, setStatus] = useState("อยู่ในฟาร์ม");
  const [buyer, setBuyer] = useState("");
  const [vaccineHistory, setVaccineHistory] = useState("");
  const [fatherId, setFatherId] = useState("");
  const [motherId, setMotherId] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setLoading(true);
    Promise.all([
      chickensApi.list(),
      coopsApi.list(),
      breedersApi.list(),
    ])
      .then(([chickensData, coopsData, breedersData]) => {
        setChickens(chickensData);
        setCoops(coopsData);
        setBreeders(breedersData);
      })
      .catch((err) => console.error("Error loading data:", err))
      .finally(() => setLoading(false));
  };

  const handleOpenCreate = () => {
    setModalMode("create");
    setName("");
    setTagColor("เขียว");
    setTagNumber("");
    setDob(new Date().toISOString().split('T')[0]);
    setSex("ไม่ระบุ");
    setCoopId(coops.length > 0 ? coops[0].name : ""); // default to first coop name/id
    setStatus("อยู่ในฟาร์ม");
    setBuyer("");
    setVaccineHistory("");
    
    const fathers = breeders.filter(b => b.type === "พ่อพันธุ์");
    const mothers = breeders.filter(b => b.type === "แม่พันธุ์");
    setFatherId(fathers.length > 0 ? fathers[0].name : "");
    setMotherId(mothers.length > 0 ? mothers[0].name : "");
    
    setImageUrl("");
    setError("");
    setShowModal(true);
  };

  const handleOpenEdit = (chicken: any) => {
    setModalMode("edit");
    setEditingId(chicken.id);
    setName(chicken.name || "");
    setTagColor(chicken.tagColor || "");
    setTagNumber(chicken.tagNumber || "");
    setDob(chicken.dob === "undefined" ? "" : (chicken.dob || ""));
    setSex(chicken.sex || "ไม่ระบุ");
    setCoopId(chicken.coopID || "");
    setStatus(chicken.status || "อยู่ในฟาร์ม");
    setBuyer(chicken.buyer || "");
    setVaccineHistory(chicken.vaccineHistory || "");
    setFatherId(chicken.fatherID || "");
    setMotherId(chicken.motherID || "");
    setImageUrl(chicken.imageUrl || "");
    setError("");
    setShowModal(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`คุณต้องการลบข้อมูลไก่ชน "${name}" ใช่หรือไม่?`)) {
      try {
        await chickensApi.delete(id);
        loadData();
      } catch (err: any) {
        alert(err.message || "เกิดข้อผิดพลาดในการลบข้อมูล");
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("กรุณากรอกชื่อไก่ชน");
      return;
    }

    const payload = {
      name,
      tagColor,
      tagNumber,
      dob: dob || "undefined",
      sex,
      coopID: coopId,
      status,
      buyer,
      vaccineHistory,
      fatherID: fatherId,
      motherID: motherId,
      imageUrl,
    };

    try {
      if (modalMode === "create") {
        await chickensApi.create(payload);
      } else {
        await chickensApi.update(editingId, payload);
      }
      setShowModal(false);
      loadData();
    } catch (err: any) {
      setError(err.message || "เกิดข้อผิดพลาดในการบันทึกข้อมูล");
    }
  };

  // Filter chickens based on search text & select filters
  const filteredChickens = chickens.filter((chicken) => {
    const matchesSearch = 
      (chicken.name && chicken.name.toLowerCase().includes(search.toLowerCase())) ||
      (chicken.tagNumber && chicken.tagNumber.includes(search)) ||
      (chicken.id && chicken.id.includes(search));
      
    const matchesCoop = filterCoop === "all" || chicken.coopID === filterCoop;
    const matchesStatus = filterStatus === "all" || chicken.status === filterStatus;
    const matchesSex = filterSex === "all" || chicken.sex === filterSex;

    return matchesSearch && matchesCoop && matchesStatus && matchesSex;
  });

  // Handle Sort Toggle
  const handleSortAge = () => {
    if (sortField === "age") {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField("age");
      setSortDirection("desc"); // Default to oldest first (descending age)
    }
  };

  // Sort chickens by age (from DOB)
  const sortedChickens = [...filteredChickens].sort((a, b) => {
    if (sortField !== "age") return 0;

    const dateA = a.dob && a.dob !== "undefined" && a.dob.trim() !== "" ? new Date(a.dob).getTime() : NaN;
    const dateB = b.dob && b.dob !== "undefined" && b.dob.trim() !== "" ? new Date(b.dob).getTime() : NaN;

    const isInvalidA = isNaN(dateA);
    const isInvalidB = isNaN(dateB);

    if (isInvalidA && isInvalidB) return 0;
    if (isInvalidA) return 1; // Keep invalid/empty DOBs at the bottom
    if (isInvalidB) return -1;

    if (sortDirection === "desc") {
      return dateA - dateB; // oldest first (descending age = earliest date first)
    } else {
      return dateB - dateA; // youngest first (ascending age = latest date first)
    }
  });

  const fathers = breeders.filter((b) => b.type === "พ่อพันธุ์");
  const mothers = breeders.filter((b) => b.type === "แม่พันธุ์");

  return (
    <div>
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}><Users size={28} color="#f59e0b" /> จัดการข้อมูลไก่ชนรายตัว</h1>
          <p style={styles.subtitle}>ทะเบียนประวัติไก่ชน คัดกรอง ค้นหา ประวัติการรับวัคซีน และการขาย</p>
        </div>
        <button onClick={handleOpenCreate} className="btn btn-primary">
          <Plus size={18} /> เพิ่มไก่ชนใหม่
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="card" style={styles.filterCard}>
        <div style={styles.searchRow}>
          <div style={styles.searchWrapper}>
            <Search size={18} style={styles.searchIcon} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: "2.5rem" }}
              placeholder="ค้นหาตามชื่อ, เลขห่วงขา, หรือ ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={styles.filterGroup}>
            <div style={styles.filterItem}>
              <Filter size={14} color="#6b7280" />
              <select className="form-control" style={styles.filterSelect} value={filterCoop} onChange={(e) => setFilterCoop(e.target.value)}>
                <option value="all">กรงเลี้ยงทั้งหมด</option>
                {coops.map(c => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div style={styles.filterItem}>
              <select className="form-control" style={styles.filterSelect} value={filterSex} onChange={(e) => setFilterSex(e.target.value)}>
                <option value="all">เพศทั้งหมด</option>
                <option value="ไม่ระบุ">ไม่ระบุ</option>
                <option value="ผู้">เพศผู้</option>
                <option value="เมีย">เพศเมีย</option>
              </select>
            </div>

            <div style={styles.filterItem}>
              <select className="form-control" style={styles.filterSelect} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
                <option value="all">สถานะทั้งหมด</option>
                <option value="อยู่ในฟาร์ม">อยู่ในฟาร์ม</option>
                <option value="ขายแล้ว">ขายแล้ว</option>
                <option value="ย้ายออก">ย้ายออก</option>
                <option value="คัดทิ้ง">คัดทิ้ง</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div style={styles.loadingContainer}>
          <div style={styles.spinner}></div>
          <p>กำลังโหลดข้อมูลไก่ชน...</p>
        </div>
      ) : filteredChickens.length === 0 ? (
        <div className="card" style={styles.emptyCard}>
          <AlertCircle size={32} color="#6b7280" />
          <p>ไม่พบข้อมูลไก่ชนตรงตามเงื่อนไขที่ค้นหา</p>
        </div>
      ) : (
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th style={{ width: "8%" }}>รูปภาพ</th>
                <th style={{ width: "14%" }}>ชื่อไก่</th>
                <th style={{ width: "11%" }}>ห่วงขา (สี/เลข)</th>
                <th 
                  style={{ width: "10%", cursor: "pointer", userSelect: "none" }}
                  onClick={handleSortAge}
                  title="คลิกเพื่อเรียงลำดับตามอายุ"
                >
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "0.25rem" }}>
                    อายุ
                    {sortField === "age" ? (
                      sortDirection === "desc" ? <ArrowDown size={13} color="#f59e0b" /> : <ArrowUp size={13} color="#f59e0b" />
                    ) : (
                      <ArrowUpDown size={13} color="#6b7280" />
                    )}
                  </div>
                </th>
                <th style={{ width: "8%" }}>เพศ</th>
                <th style={{ width: "11%" }}>กรงเลี้ยง (Coop)</th>
                <th style={{ width: "15%" }}>สายพันธุ์ (พ่อ/แม่)</th>
                <th style={{ width: "11%" }}>สถานะ</th>
                <th style={{ width: "12%", textAlign: "center" }}>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {sortedChickens.map((chicken) => (
                <tr key={chicken.id} onClick={() => handleOpenEdit(chicken)} style={{ cursor: "pointer" }} title="คลิกเพื่อแก้ไขข้อมูล">
                  <td>
                    <img 
                      src={chicken.imageUrl || "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=100"} 
                      alt={chicken.name} 
                      style={styles.thumb}
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1548767797-d8c844163c4c?w=100";
                      }}
                    />
                  </td>
                  <td style={{ fontWeight: 600, color: "#fff" }}>{chicken.name}</td>
                  <td>
                    <span className="badge badge-warning" style={styles.tagBadge(chicken.tagColor)}>
                      {chicken.tagColor}-{chicken.tagNumber}
                    </span>
                  </td>
                  <td style={{ color: "#f59e0b", fontWeight: 600 }}>{calculateAge(chicken.dob)}</td>
                  <td>{chicken.sex}</td>
                  <td style={{ color: "#9ca3af" }}>{chicken.coopID || "-"}</td>
                  <td style={{ fontSize: "0.8rem", color: "#9ca3af" }}>
                    <div>พ่อ: {chicken.fatherID || "-"}</div>
                    <div>แม่: {chicken.motherID || "-"}</div>
                  </td>
                  <td>
                    <span className={`badge ${chicken.status === "อยู่ในฟาร์ม" ? "badge-success" : chicken.status === "ขายแล้ว" ? "badge-info" : "badge-danger"}`}>
                      {chicken.status || "ไม่ระบุ"}
                    </span>
                  </td>
                  <td>
                    <div style={styles.actionCell}>
                      <button onClick={(e) => { e.stopPropagation(); handleOpenEdit(chicken); }} className="btn btn-secondary" style={styles.actionBtn}>
                        <Edit2 size={12} />
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleDelete(chicken.id, chicken.name); }} className="btn btn-danger" style={styles.actionBtn}>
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
              <h3>{modalMode === "create" ? "เพิ่มข้อมูลไก่ชนใหม่" : "แก้ไขข้อมูลไก่ชน"}</h3>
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
                <div className="form-group" style={{ flex: 2 }}>
                  <label className="form-label">ชื่อไก่ชน *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="เช่น เขียว190, ดำดื้อ"
                    required
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">เพศ *</label>
                  <select className="form-control" value={sex} onChange={(e) => setSex(e.target.value)}>
                    <option value="ไม่ระบุ">ไม่ระบุ</option>
                    <option value="ผู้">ผู้ (Cock)</option>
                    <option value="เมีย">เมีย (Hen)</option>
                  </select>
                </div>
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">สีห่วงขา</label>
                  <input
                    type="text"
                    className="form-control"
                    value={tagColor}
                    onChange={(e) => setTagColor(e.target.value)}
                    placeholder="เช่น เขียว, แดง, เหลือง"
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">เลขห่วงขา</label>
                  <input
                    type="text"
                    className="form-control"
                    value={tagNumber}
                    onChange={(e) => setTagNumber(e.target.value)}
                    placeholder="เช่น 190, 007"
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">วันเกิด (DOB) {dob && dob !== "undefined" && dob.trim() !== "" && ` - อายุ: ${calculateAge(dob)}`}</label>
                  <input
                    type="text"
                    className="form-control"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    placeholder="YYYY-MM-DD"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">กรงที่อยู่ (Coop)</label>
                  <select className="form-control" value={coopId} onChange={(e) => setCoopId(e.target.value)}>
                    <option value="">-- เลือกกรง (หรือพิมพ์เอง) --</option>
                    {coops.map(c => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="form-control"
                    style={{ marginTop: "0.5rem" }}
                    value={coopId}
                    onChange={(e) => setCoopId(e.target.value)}
                    placeholder="หรือพิมพ์ชื่อกรงเอง"
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">สถานะทะเบียน</label>
                  <select className="form-control" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="อยู่ในฟาร์ม">อยู่ในฟาร์ม</option>
                    <option value="ขายแล้ว">ขายแล้ว</option>
                    <option value="ย้ายออก">ย้ายออก</option>
                    <option value="คัดทิ้ง">คัดทิ้ง</option>
                  </select>
                </div>
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">พ่อพันธุ์ (Sire)</label>
                  <select className="form-control" value={fatherId} onChange={(e) => setFatherId(e.target.value)}>
                    <option value="">-- เลือกพ่อพันธุ์ (หรือพิมพ์เอง) --</option>
                    {fathers.map(f => (
                      <option key={f.id} value={f.name}>{f.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="form-control"
                    style={{ marginTop: "0.5rem" }}
                    value={fatherId}
                    onChange={(e) => setFatherId(e.target.value)}
                    placeholder="หรือพิมพ์พ่อพันธุ์เอง"
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">แม่พันธุ์ (Dam)</label>
                  <select className="form-control" value={motherId} onChange={(e) => setMotherId(e.target.value)}>
                    <option value="">-- เลือกแม่พันธุ์ (หรือพิมพ์เอง) --</option>
                    {mothers.map(m => (
                      <option key={m.id} value={m.name}>{m.name}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className="form-control"
                    style={{ marginTop: "0.5rem" }}
                    value={motherId}
                    onChange={(e) => setMotherId(e.target.value)}
                    placeholder="หรือพิมพ์แม่พันธุ์เอง"
                  />
                </div>
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">ผู้ซื้อ (กรณีที่ขายแล้ว)</label>
                  <input
                    type="text"
                    className="form-control"
                    value={buyer}
                    onChange={(e) => setBuyer(e.target.value)}
                    placeholder="ชื่อผู้ซื้อ / รายละเอียดผู้ซื้อ"
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label className="form-label">ลิงก์รูปภาพ (Image URL)</label>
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

              <div className="form-group">
                <label className="form-label">ประวัติการทำวัคซีน / บันทึกประวัติการเลี้ยงดู</label>
                <textarea
                  className="form-control"
                  style={{ minHeight: "60px", resize: "vertical" }}
                  value={vaccineHistory}
                  onChange={(e) => setVaccineHistory(e.target.value)}
                  placeholder="เช่น ทำวัคซีนอหิวาต์เมื่อ 2026-02-12, บันทึกการรักษาแผลหน้าคอ"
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
  filterCard: {
    padding: "1.25rem 1.5rem",
    marginBottom: "2rem",
  },
  searchRow: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "1.5rem",
    flexWrap: "wrap" as const,
  },
  searchWrapper: {
    position: "relative" as const,
    flex: 1,
    minWidth: "260px",
    display: "flex",
    alignItems: "center",
  },
  searchIcon: {
    position: "absolute" as const,
    left: "12px",
    color: "#6b7280",
  },
  filterGroup: {
    display: "flex",
    gap: "1rem",
    alignItems: "center",
    flexWrap: "wrap" as const,
  },
  filterItem: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    background: "rgba(0, 0, 0, 0.2)",
    padding: "0.25rem 0.75rem",
    borderRadius: "8px",
    border: "1px solid rgba(255, 255, 255, 0.05)",
  },
  filterSelect: {
    border: "none",
    background: "none",
    padding: "0.35rem 0.5rem",
    fontSize: "0.85rem",
    color: "#e5e7eb",
    width: "auto",
    cursor: "pointer",
    minWidth: "120px",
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
  tagBadge: (color: string) => {
    let bg = "rgba(255, 255, 255, 0.1)";
    let fg = "#fff";
    if (color === "เขียว" || color === "green") { bg = "rgba(16, 185, 129, 0.15)"; fg = "#10b981"; }
    else if (color === "แดง" || color === "red") { bg = "rgba(239, 68, 68, 0.15)"; fg = "#ef4444"; }
    else if (color === "เหลือง" || color === "yellow") { bg = "rgba(245, 158, 11, 0.15)"; fg = "#f59e0b"; }
    else if (color === "น้ำเงิน" || color === "blue") { bg = "rgba(59, 130, 246, 0.15)"; fg = "#3b82f6"; }
    
    return {
      background: bg,
      color: fg,
      fontWeight: 700,
      fontSize: "0.75rem",
      textTransform: "none" as const,
    };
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
    maxWidth: "650px",
    width: "100%",
    padding: "2rem",
    maxHeight: "90vh",
    overflowY: "auto" as const,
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
