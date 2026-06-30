package database

import (
	"encoding/csv"
	"fmt"
	"io"
	"log"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"harvestfarm-backend/models"
	"gorm.io/driver/postgres"
	"gorm.io/gorm"
)

var DB *gorm.DB

// InitDB initializes connection to PostgreSQL and runs migrations
func InitDB(dsn string) (*gorm.DB, error) {
	var err error
	
	// Wait up to 10 seconds for database to be ready
	for i := 0; i < 10; i++ {
		DB, err = gorm.Open(postgres.Open(dsn), &gorm.Config{})
		if err == nil {
			break
		}
		log.Printf("Waiting for database connection (%d/10)...", i+1)
		time.Sleep(1 * time.Second)
	}

	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	log.Println("Database connection established.")

	// Auto migrate schemas
	err = DB.AutoMigrate(
		&models.Admin{},
		&models.Config{},
		&models.Coop{},
		&models.Breeder{},
		&models.Litter{},
		&models.Chicken{},
		&models.News{},
		&models.Visitor{},
	)
	if err != nil {
		return nil, fmt.Errorf("failed to run database migration: %w", err)
	}

	log.Println("Database migration completed.")

	// Seed database from CSV files if empty (supports environment configuration)
	csvDir := os.Getenv("CSV_SEED_DIR")
	if csvDir == "" {
		csvDir = "C:\\Users\\Windows 11\\.gemini\\antigravity\\brain\\be19397d-55ec-48fc-85e4-7d2f0e51a0bd\\scratch\\csv"
	}
	SeedFromCSVs(csvDir)

	return DB, nil
}

// SeedFromCSVs seeds database tables if they are empty
func SeedFromCSVs(csvDir string) {
	log.Println("Checking database for seeding...")

	// 1. Seed Config
	var configCount int64
	DB.Model(&models.Config{}).Count(&configCount)
	if configCount == 0 {
		log.Println("Seeding Config table...")
		records := readCSV(filepath.Join(csvDir, "Config.csv"))
		for _, record := range records {
			if len(record) >= 2 && record[0] != "Key" {
				DB.Create(&models.Config{Key: record[0], Value: record[1]})
			}
		}
	}

	// 2. Seed Admins
	var adminCount int64
	DB.Model(&models.Admin{}).Count(&adminCount)
	if adminCount == 0 {
		log.Println("Seeding Admins table...")
		records := readCSV(filepath.Join(csvDir, "Admins.csv"))
		for _, record := range records {
			if len(record) >= 3 && record[0] != "Username" {
				DB.Create(&models.Admin{Username: record[0], Password: record[1], Name: record[2]})
			}
		}
	}

	// 3. Seed Coops
	var coopCount int64
	DB.Model(&models.Coop{}).Count(&coopCount)
	if coopCount == 0 {
		log.Println("Seeding Coops table...")
		records := readCSV(filepath.Join(csvDir, "Coops.csv"))
		for _, record := range records {
			if len(record) >= 3 && record[0] != "ID" {
				DB.Create(&models.Coop{ID: record[0], Name: record[1], Description: record[2]})
			}
		}
	}

	// 4. Seed Breeders
	var breederCount int64
	DB.Model(&models.Breeder{}).Count(&breederCount)
	if breederCount == 0 {
		log.Println("Seeding Breeders table...")
		records := readCSV(filepath.Join(csvDir, "Breeders.csv"))
		for _, record := range records {
			if len(record) >= 8 && record[0] != "ID" {
				DB.Create(&models.Breeder{
					ID:        record[0],
					Type:      record[1],
					Name:      record[2],
					Code:      record[3],
					DOB:       record[4],
					Traits:    record[5],
					ImageURL:  record[6],
					Status:    record[7],
					CreatedAt: time.Now(),
				})
			}
		}
	}

	// 5. Seed Litters
	var litterCount int64
	DB.Model(&models.Litter{}).Count(&litterCount)
	if litterCount == 0 {
		log.Println("Seeding Litters table...")
		records := readCSV(filepath.Join(csvDir, "Litters.csv"))
		for _, record := range records {
			if len(record) >= 8 && record[0] != "ID" {
				qty, _ := strconv.Atoi(record[5])
				DB.Create(&models.Litter{
					ID:         record[0],
					BatchName:  record[1],
					FatherName: record[2],
					MotherName: record[3],
					BirthDate:  record[4],
					Quantity:   qty,
					Status:     record[6],
					ImageURL:   record[7],
					CreatedAt:  time.Now(),
				})
			}
		}
	}

	// 6. Seed Chickens
	var chickenCount int64
	DB.Model(&models.Chicken{}).Count(&chickenCount)
	if chickenCount == 0 {
		log.Println("Seeding Chickens table...")
		records := readCSV(filepath.Join(csvDir, "Chickens.csv"))
		for _, record := range records {
			if len(record) >= 13 && record[0] != "ID" {
				DB.Create(&models.Chicken{
					ID:             record[0],
					Name:           record[1],
					TagColor:       record[2],
					TagNumber:      record[3],
					DOB:            record[4],
					Sex:            record[5],
					CoopID:         record[6],
					Status:         record[7],
					Buyer:          record[8],
					VaccineHistory: record[9],
					FatherID:       record[10],
					MotherID:       record[11],
					ImageURL:       record[12],
					CreatedAt:      time.Now(),
				})
			}
		}
	}

	// 7. Seed News
	var newsCount int64
	DB.Model(&models.News{}).Count(&newsCount)
	if newsCount == 0 {
		log.Println("Seeding News table...")
		records := readCSV(filepath.Join(csvDir, "News.csv"))
		for _, record := range records {
			if len(record) >= 4 && record[0] != "ID" {
				DB.Create(&models.News{
					ID:      record[0],
					Title:   record[1],
					Content: record[2],
					Date:    record[3],
				})
			}
		}
	}

	// 8. Seed Visitors
	var visitorCount int64
	DB.Model(&models.Visitor{}).Count(&visitorCount)
	if visitorCount == 0 {
		log.Println("Seeding Visitors table...")
		records := readCSV(filepath.Join(csvDir, "Visitors.csv"))
		
		// Sum counts by date
		dateCounts := make(map[string]int)
		for _, record := range records {
			if len(record) >= 2 && record[0] != "Date" {
				date := record[0]
				count, _ := strconv.Atoi(record[1])
				if count == 0 {
					count = 1
				}
				dateCounts[date] += count
			}
		}
		
		for date, count := range dateCounts {
			DB.Create(&models.Visitor{Date: date, Count: count})
		}
	}

	log.Println("Checking database for seeding completed.")
}

func readCSV(filePath string) [][]string {
	file, err := os.Open(filePath)
	if err != nil {
		log.Printf("Warning: Failed to open CSV file %s: %v", filePath, err)
		return nil
	}
	defer file.Close()

	reader := csv.NewReader(file)
	// Some fields might contain newlines, which is standard for CSV, and encoding/csv handles it.
	// But let's allow variable number of fields in case lines are malformed.
	reader.FieldsPerRecord = -1 
	
	var records [][]string
	for {
		record, err := reader.Read()
		if err == io.EOF {
			break
		}
		if err != nil {
			// Skip bad lines instead of failing
			continue
		}
		
		// Trim fields
		for i := range record {
			record[i] = strings.TrimSpace(record[i])
		}
		records = append(records, record)
	}

	return records
}
