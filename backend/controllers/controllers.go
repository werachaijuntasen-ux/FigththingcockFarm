package controllers

import (
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"harvestfarm-backend/database"
	"harvestfarm-backend/models"
	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v4"
)

var JwtSecret = []byte("harvestfarm_secret_key_2026")

// AuthRequired is the middleware to protect routes
func AuthRequired(c *fiber.Ctx) error {
	authHeader := c.Get("Authorization")
	if authHeader == "" {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Missing authorization token"})
	}

	tokenStr := strings.TrimPrefix(authHeader, "Bearer ")
	token, err := jwt.Parse(tokenStr, func(token *jwt.Token) (interface{}, error) {
		return JwtSecret, nil
	})

	if err != nil || !token.Valid {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid or expired token"})
	}

	claims := token.Claims.(jwt.MapClaims)
	c.Locals("username", claims["username"])
	return c.Next()
}

// Helper to check string prefixes
func stringsHasPrefix(s, prefix string) bool {
	return len(s) >= len(prefix) && s[:len(prefix)] == prefix
}

// Import strings package internally or do inline replacement
var strings = struct {
	TrimPrefix func(string, string) string
}{
	TrimPrefix: func(s, prefix string) string {
		if stringsHasPrefix(s, prefix) {
			return s[len(prefix):]
		}
		return s
	},
}

// Login handles admin authentication
func Login(c *fiber.Ctx) error {
	type LoginInput struct {
		Username string `json:"username"`
		Password string `json:"password"`
	}

	var input LoginInput
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	var admin models.Admin
	result := database.DB.Where("username = ?", input.Username).First(&admin)
	if result.Error != nil {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	// Simple plain-text password check matching current sheet data,
	// or fallback to bcrypt in case user implements hashed password later.
	if admin.Password != input.Password {
		return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{"error": "Invalid credentials"})
	}

	// Generate JWT token
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, jwt.MapClaims{
		"username": admin.Username,
		"exp":      time.Now().Add(time.Hour * 24 * 7).Unix(), // 1 week
	})

	tokenString, err := token.SignedString(JwtSecret)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Cannot sign token"})
	}

	return c.JSON(fiber.Map{
		"token": tokenString,
		"admin": fiber.Map{
			"username": admin.Username,
			"name":     admin.Name,
		},
	})
}

// GetConfig returns the farm configurations as an object
func GetConfig(c *fiber.Ctx) error {
	var configs []models.Config
	database.DB.Find(&configs)

	res := make(map[string]string)
	for _, config := range configs {
		res[config.Key] = config.Value
	}

	// Default fallback config values if not seeded
	if _, ok := res["websiteName"]; !ok {
		res["websiteName"] = "ธรรศศรัณย์ฟาร์ม"
	}
	if _, ok := res["footerText"]; !ok {
		res["footerText"] = "Copyright 2026 @ ธรรศศรัณย์ฟาร์ม"
	}

	return c.JSON(res)
}

// UpdateConfig updates farm configurations
func UpdateConfig(c *fiber.Ctx) error {
	var input map[string]string
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	for key, value := range input {
		var config models.Config
		err := database.DB.Where("key = ?", key).First(&config).Error
		if err == nil {
			config.Value = value
			database.DB.Save(&config)
		} else {
			database.DB.Create(&models.Config{Key: key, Value: value})
		}
	}

	return c.JSON(fiber.Map{"message": "Configurations updated successfully"})
}

// GetCoops returns all coops
func GetCoops(c *fiber.Ctx) error {
	var coops []models.Coop
	database.DB.Order("name ASC").Find(&coops)
	return c.JSON(coops)
}

// CreateCoop creates a coop
func CreateCoop(c *fiber.Ctx) error {
	var coop models.Coop
	if err := c.BodyParser(&coop); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	if coop.ID == "" {
		coop.ID = strconv.FormatInt(time.Now().UnixNano()/1000000, 10)
	}

	if err := database.DB.Create(&coop).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(coop)
}

// UpdateCoop updates a coop
func UpdateCoop(c *fiber.Ctx) error {
	id := c.Params("id")
	var input models.Coop
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	var coop models.Coop
	if err := database.DB.First(&coop, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Coop not found"})
	}

	coop.Name = input.Name
	coop.Description = input.Description

	database.DB.Save(&coop)
	return c.JSON(coop)
}

// DeleteCoop deletes a coop
func DeleteCoop(c *fiber.Ctx) error {
	id := c.Params("id")
	if err := database.DB.Delete(&models.Coop{}, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(fiber.Map{"message": "Coop deleted successfully"})
}

// GetBreeders returns breeders with optional type filter
func GetBreeders(c *fiber.Ctx) error {
	bType := c.Query("type")
	var breeders []models.Breeder
	
	db := database.DB
	if bType != "" {
		db = db.Where("type = ?", bType)
	}
	
	db.Order("name ASC").Find(&breeders)
	return c.JSON(breeders)
}

// CreateBreeder creates a breeder
func CreateBreeder(c *fiber.Ctx) error {
	var breeder models.Breeder
	if err := c.BodyParser(&breeder); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	if breeder.ID == "" {
		breeder.ID = strconv.FormatInt(time.Now().UnixNano()/1000000, 10)
	}
	breeder.CreatedAt = time.Now()

	if err := database.DB.Create(&breeder).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(breeder)
}

// UpdateBreeder updates a breeder
func UpdateBreeder(c *fiber.Ctx) error {
	id := c.Params("id")
	var input models.Breeder
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	var breeder models.Breeder
	if err := database.DB.First(&breeder, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Breeder not found"})
	}

	oldName := breeder.Name
	newName := input.Name

	breeder.Name = input.Name
	breeder.Type = input.Type
	breeder.Code = input.Code
	breeder.DOB = input.DOB
	breeder.Traits = input.Traits
	breeder.ImageURL = input.ImageURL
	breeder.Status = input.Status

	if err := database.DB.Save(&breeder).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	// If name has changed, cascade the update to Litters and Chickens
	if oldName != newName && oldName != "" && newName != "" {
		// Update Litters
		database.DB.Model(&models.Litter{}).Where("father_name = ?", oldName).Update("father_name", newName)
		database.DB.Model(&models.Litter{}).Where("mother_name = ?", oldName).Update("mother_name", newName)

		// Update Chickens
		database.DB.Model(&models.Chicken{}).Where("father_id = ?", oldName).Update("father_id", newName)
		database.DB.Model(&models.Chicken{}).Where("mother_id = ?", oldName).Update("mother_id", newName)
	}

	return c.JSON(breeder)
}

// DeleteBreeder deletes a breeder
func DeleteBreeder(c *fiber.Ctx) error {
	id := c.Params("id")
	if err := database.DB.Delete(&models.Breeder{}, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(fiber.Map{"message": "Breeder deleted successfully"})
}

// GetLitters returns all litters
func GetLitters(c *fiber.Ctx) error {
	var litters []models.Litter
	database.DB.Order("birth_date DESC").Find(&litters)
	return c.JSON(litters)
}

// CreateLitter creates a litter
func CreateLitter(c *fiber.Ctx) error {
	var litter models.Litter
	if err := c.BodyParser(&litter); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	if litter.ID == "" {
		litter.ID = strconv.FormatInt(time.Now().UnixNano()/1000000, 10)
	}
	litter.CreatedAt = time.Now()

	if err := database.DB.Create(&litter).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(litter)
}

// UpdateLitter updates a litter
func UpdateLitter(c *fiber.Ctx) error {
	id := c.Params("id")
	var input models.Litter
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	var litter models.Litter
	if err := database.DB.First(&litter, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Litter not found"})
	}

	litter.BatchName = input.BatchName
	litter.FatherName = input.FatherName
	litter.MotherName = input.MotherName
	litter.BirthDate = input.BirthDate
	litter.Quantity = input.Quantity
	litter.Status = input.Status
	litter.ImageURL = input.ImageURL

	database.DB.Save(&litter)
	return c.JSON(litter)
}

// DeleteLitter deletes a litter
func DeleteLitter(c *fiber.Ctx) error {
	id := c.Params("id")
	if err := database.DB.Delete(&models.Litter{}, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(fiber.Map{"message": "Litter deleted successfully"})
}

// GetChickens returns all chickens with optional filter
func GetChickens(c *fiber.Ctx) error {
	coop := c.Query("coop")
	status := c.Query("status")
	sex := c.Query("sex")

	var chickens []models.Chicken
	db := database.DB

	if coop != "" {
		db = db.Where("coop_id = ?", coop)
	}
	if status != "" {
		db = db.Where("status = ?", status)
	}
	if sex != "" {
		db = db.Where("sex = ?", sex)
	}

	db.Order("name ASC").Find(&chickens)
	return c.JSON(chickens)
}

// GetChicken returns a single chicken by ID
func GetChicken(c *fiber.Ctx) error {
	id := c.Params("id")
	var chicken models.Chicken
	if err := database.DB.First(&chicken, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Chicken not found"})
	}
	return c.JSON(chicken)
}

// CreateChicken creates a chicken
func CreateChicken(c *fiber.Ctx) error {
	var chicken models.Chicken
	if err := c.BodyParser(&chicken); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	if chicken.ID == "" {
		chicken.ID = strconv.FormatInt(time.Now().UnixNano()/1000000, 10)
	}
	chicken.CreatedAt = time.Now()

	if err := database.DB.Create(&chicken).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(chicken)
}

// UpdateChicken updates a chicken
func UpdateChicken(c *fiber.Ctx) error {
	id := c.Params("id")
	var input models.Chicken
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	var chicken models.Chicken
	if err := database.DB.First(&chicken, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "Chicken not found"})
	}

	chicken.Name = input.Name
	chicken.TagColor = input.TagColor
	chicken.TagNumber = input.TagNumber
	chicken.DOB = input.DOB
	chicken.Sex = input.Sex
	chicken.CoopID = input.CoopID
	chicken.Status = input.Status
	chicken.Buyer = input.Buyer
	chicken.VaccineHistory = input.VaccineHistory
	chicken.FatherID = input.FatherID
	chicken.MotherID = input.MotherID
	chicken.ImageURL = input.ImageURL

	database.DB.Save(&chicken)
	return c.JSON(chicken)
}

// DeleteChicken deletes a chicken
func DeleteChicken(c *fiber.Ctx) error {
	id := c.Params("id")
	if err := database.DB.Delete(&models.Chicken{}, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(fiber.Map{"message": "Chicken deleted successfully"})
}

// GetNews returns all news articles
func GetNews(c *fiber.Ctx) error {
	var news []models.News
	database.DB.Order("date DESC").Find(&news)
	return c.JSON(news)
}

// CreateNews creates a news article
func CreateNews(c *fiber.Ctx) error {
	var news models.News
	if err := c.BodyParser(&news); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	if news.ID == "" {
		news.ID = strconv.FormatInt(time.Now().UnixNano()/1000000, 10)
	}
	if news.Date == "" {
		news.Date = time.Now().Format("2006-01-02T15:04:05.000Z")
	}

	if err := database.DB.Create(&news).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}

	return c.JSON(news)
}

// UpdateNews updates a news article
func UpdateNews(c *fiber.Ctx) error {
	id := c.Params("id")
	var input models.News
	if err := c.BodyParser(&input); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Cannot parse body"})
	}

	var news models.News
	if err := database.DB.First(&news, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusNotFound).JSON(fiber.Map{"error": "News not found"})
	}

	news.Title = input.Title
	news.Content = input.Content
	if input.Date != "" {
		news.Date = input.Date
	}

	database.DB.Save(&news)
	return c.JSON(news)
}

// DeleteNews deletes a news article
func DeleteNews(c *fiber.Ctx) error {
	id := c.Params("id")
	if err := database.DB.Delete(&models.News{}, "id = ?", id).Error; err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": err.Error()})
	}
	return c.JSON(fiber.Map{"message": "News deleted successfully"})
}

// GetVisitorStats returns visitor statistics by date
func GetVisitorStats(c *fiber.Ctx) error {
	var stats []models.Visitor
	database.DB.Order("date DESC").Limit(30).Find(&stats)
	
	// Reverse list to chronological order for charts
	n := len(stats)
	for i := 0; i < n/2; i++ {
		stats[i], stats[n-1-i] = stats[n-1-i], stats[i]
	}
	
	return c.JSON(stats)
}

// IncrementVisitorCount increments visitor count for today
func IncrementVisitorCount(c *fiber.Ctx) error {
	// Simple date key e.g., "15/1/2569" or "24/6/2026"
	// To align with sheets date, let's use: Day/Month/Year_in_Thai (Buddhist calendar = Year + 543)
	now := time.Now()
	day := strconv.Itoa(now.Day())
	month := strconv.Itoa(int(now.Month()))
	year := strconv.Itoa(now.Year() + 543)
	dateKey := day + "/" + month + "/" + year

	var visitor models.Visitor
	result := database.DB.Where("date = ?", dateKey).First(&visitor)
	if result.Error == nil {
		visitor.Count++
		database.DB.Save(&visitor)
	} else {
		visitor = models.Visitor{Date: dateKey, Count: 1}
		database.DB.Create(&visitor)
	}

	return c.JSON(visitor)
}

// UploadFile handles image upload and saves it locally
func UploadFile(c *fiber.Ctx) error {
	file, err := c.FormFile("image")
	if err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{"error": "Failed to get file from request"})
	}

	// Create uploads directory if not exists
	err = os.MkdirAll("./uploads", os.ModePerm)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to create uploads directory"})
	}

	// Generate unique filename using millisecond timestamp
	ext := filepath.Ext(file.Filename)
	uniqueFilename := fmt.Sprintf("%d%s", time.Now().UnixNano()/1000000, ext)
	savePath := filepath.Join("./uploads", uniqueFilename)

	// Save file to destination
	err = c.SaveFile(file, savePath)
	if err != nil {
		return c.Status(fiber.StatusInternalServerError).JSON(fiber.Map{"error": "Failed to save file"})
	}

	// Return URL (dynamically constructed from request hostname)
	url := fmt.Sprintf("%s/uploads/%s", c.BaseURL(), uniqueFilename)

	return c.JSON(fiber.Map{
		"url": url,
	})
}
