package models

import "time"

// Admin represents an administrator account
type Admin struct {
	Username string `gorm:"primaryKey;size:100" json:"username"`
	Password string `gorm:"size:255" json:"password"`
	Name     string `gorm:"size:255" json:"name"`
}

// Config represents a site configuration key-value pair
type Config struct {
	Key   string `gorm:"primaryKey;size:100" json:"key"`
	Value string `gorm:"type:text" json:"value"`
}

// Coop represents a chicken coop/cage/pen
type Coop struct {
	ID          string `gorm:"primaryKey;size:50" json:"id"`
	Name        string `gorm:"size:255;uniqueIndex" json:"name"`
	Description string `gorm:"type:text" json:"description"`
}

// Breeder represents a father/mother breeding cock/hen
type Breeder struct {
	ID       string    `gorm:"primaryKey;size:50" json:"id"`
	Type     string    `gorm:"size:50" json:"type"` // พ่อพันธุ์ or แม่พันธุ์
	Name     string    `gorm:"size:255;uniqueIndex" json:"name"`
	Code     string    `gorm:"size:100" json:"code"`
	DOB      string    `gorm:"size:100" json:"dob"` // Stored as string to handle "undefined" or dates
	Traits   string    `gorm:"type:text" json:"traits"`
	ImageURL string    `gorm:"type:text" json:"imageUrl"`
	Status   string    `gorm:"size:100" json:"status"`
	CreatedAt time.Time `json:"createdAt"`
}

// Litter represents a batch/clutch of eggs or chicks
type Litter struct {
	ID         string    `gorm:"primaryKey;size:50" json:"id"`
	BatchName  string    `gorm:"size:255" json:"batchName"`
	FatherName string    `gorm:"size:255" json:"fatherName"`
	MotherName string    `gorm:"size:255" json:"motherName"`
	BirthDate  string    `gorm:"size:100" json:"birthDate"`
	Quantity   int       `json:"quantity"`
	Status     string    `gorm:"size:100" json:"status"` // e.g. อนุบาล, กำลังโต
	ImageURL   string    `gorm:"type:text" json:"imageUrl"`
	CreatedAt  time.Time `json:"createdAt"`
}

// Chicken represents an individual chicken in the farm
type Chicken struct {
	ID             string    `gorm:"primaryKey;size:50" json:"id"`
	Name           string    `gorm:"size:255" json:"name"`
	TagColor       string    `gorm:"size:100" json:"tagColor"`
	TagNumber      string    `gorm:"size:100" json:"tagNumber"`
	DOB            string    `gorm:"size:100" json:"dob"`
	Sex            string    `gorm:"size:100" json:"sex"` // ไม่ระบุ, ผู้, เมีย
	CoopID         string    `gorm:"size:100" json:"coopId"` // Can be Name or ID from sheet
	Status         string    `gorm:"size:100" json:"status"` // อยู่ในฟาร์ม, ขายแล้ว
	Buyer          string    `gorm:"size:255" json:"buyer"`
	VaccineHistory string    `gorm:"type:text" json:"vaccineHistory"`
	FatherID       string    `gorm:"size:255" json:"fatherId"` // Father Breeder name or ID
	MotherID       string    `gorm:"size:255" json:"motherId"` // Mother Breeder name or ID
	ImageURL       string    `gorm:"type:text" json:"imageUrl"`
	CreatedAt      time.Time `json:"createdAt"`
}

// News represents a farm announcement/article
type News struct {
	ID      string    `gorm:"primaryKey;size:50" json:"id"`
	Title   string    `gorm:"size:255" json:"title"`
	Content string    `gorm:"type:text" json:"content"`
	Date    string    `gorm:"size:100" json:"date"` // Stored as ISO string
}

// Visitor logs the visit count per day
type Visitor struct {
	Date  string `gorm:"primaryKey;size:100" json:"date"`
	Count int    `json:"count"`
}
