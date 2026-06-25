package main

import (
	"log"

	"harvestfarm-backend/controllers"
	"harvestfarm-backend/database"
	"github.com/gofiber/fiber/v2"
	"github.com/gofiber/fiber/v2/middleware/cors"
	"github.com/gofiber/fiber/v2/middleware/logger"
	"github.com/gofiber/fiber/v2/middleware/recover"
)

func main() {
	// DSN for local Docker Postgres database
	dsn := "host=localhost user=postgres password=postgres dbname=havestfarm port=5432 sslmode=disable TimeZone=Asia/Bangkok"

	// Initialize Database
	db, err := database.InitDB(dsn)
	if err != nil {
		log.Fatalf("Fatal: Database initialization failed: %v", err)
	}
	sqlDB, _ := db.DB()
	defer sqlDB.Close()

	// Initialize Fiber app
	app := fiber.New(fiber.Config{
		AppName: "HavestFarm API v1",
	})

	// Static route to serve uploaded files
	app.Static("/uploads", "./uploads")

	// Middelwares
	app.Use(logger.New())
	app.Use(recover.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: "http://localhost:3000, http://127.0.0.1:3000",
		AllowHeaders: "Origin, Content-Type, Accept, Authorization",
		AllowMethods: "GET, POST, PUT, DELETE, OPTIONS",
	}))

	// Register API endpoints
	api := app.Group("/api")

	// Public Routes
	api.Post("/auth/login", controllers.Login)
	api.Get("/config", controllers.GetConfig)
	api.Get("/coops", controllers.GetCoops)
	api.Get("/breeders", controllers.GetBreeders)
	api.Get("/litters", controllers.GetLitters)
	api.Get("/chickens", controllers.GetChickens)
	api.Get("/chickens/:id", controllers.GetChicken)
	api.Get("/news", controllers.GetNews)
	api.Post("/visitors/increment", controllers.IncrementVisitorCount)

	// Admin protected routes (JWT Required)
	admin := api.Group("", controllers.AuthRequired)

	// Admin File Upload route
	admin.Post("/upload", controllers.UploadFile)

	// Admin Config routes
	admin.Put("/config", controllers.UpdateConfig)

	// Admin Coops routes
	admin.Post("/coops", controllers.CreateCoop)
	admin.Put("/coops/:id", controllers.UpdateCoop)
	admin.Delete("/coops/:id", controllers.DeleteCoop)

	// Admin Breeders routes
	admin.Post("/breeders", controllers.CreateBreeder)
	admin.Put("/breeders/:id", controllers.UpdateBreeder)
	admin.Delete("/breeders/:id", controllers.DeleteBreeder)

	// Admin Litters routes
	admin.Post("/litters", controllers.CreateLitter)
	admin.Put("/litters/:id", controllers.UpdateLitter)
	admin.Delete("/litters/:id", controllers.DeleteLitter)

	// Admin Chickens routes
	admin.Post("/chickens", controllers.CreateChicken)
	admin.Put("/chickens/:id", controllers.UpdateChicken)
	admin.Delete("/chickens/:id", controllers.DeleteChicken)

	// Admin News routes
	admin.Post("/news", controllers.CreateNews)
	admin.Put("/news/:id", controllers.UpdateNews)
	admin.Delete("/news/:id", controllers.DeleteNews)

	// Admin Visitor Stats routes
	admin.Get("/visitors/stats", controllers.GetVisitorStats)

	// Start server
	log.Println("Starting API server on port 8080...")
	log.Fatal(app.Listen(":8080"))
}
