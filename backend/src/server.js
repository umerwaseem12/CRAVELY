
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { PrismaClient } from "@prisma/client";

dotenv.config();

const app = express();
const prisma = new PrismaClient();

app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

// Home API
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to CRAVELY API!",
    status: "Running"
  });
});

// Health Check API
app.get("/api/health", async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.json({
      success: true,
      message: "CRAVELY Backend and Database are working!"
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed"
    });
  }
});


// Get All Restaurants
app.get("/api/restaurants", async (req, res) => {
  try {
    const restaurants = await prisma.restaurant.findMany({
      where: { isActive: true },
      include: { menuItems: true }
    });

    res.json({
      success: true,
      count: restaurants.length,
      restaurants
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch restaurants"
    });
  }
});

// Add New Restaurant
app.post("/api/restaurants", async (req, res) => {
  try {
    const { name, description, address, city, image } = req.body;

    if (!name || !address || !city) {
      return res.status(400).json({
        success: false,
        message: "Name, address and city are required"
      });
    }

    const restaurant = await prisma.restaurant.create({
      data: {
        name,
        description,
        address,
        city,
        image
      }
    });

    res.status(201).json({
      success: true,
      restaurant
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create restaurant"
    });
  }
});


 // Get Restaurant Menu
app.get("/api/restaurants/:restaurantId/menu", async (req, res) => {
  try {
    const { restaurantId } = req.params;

    const menuItems = await prisma.menuItem.findMany({
      where: {
        restaurantId,
        isAvailable: true
      }
    });

    res.json({
      success: true,
      count: menuItems.length,
      menuItems
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch menu"
    });
  }
});

// Add New Food Item
app.post("/api/menu", async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      image,
      category,
      restaurantId
    } = req.body;

    if (!name || price === undefined || !category || !restaurantId) {
      return res.status(400).json({
        success: false,
        message: "Name, price, category and restaurantId are required"
      });
    }

    const numericPrice = Number(price);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return res.status(400).json({
        success: false,
        message: "Price must be a positive number"
      });
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId }
    });

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found"
      });
    }

    const menuItem = await prisma.menuItem.create({
      data: {
        name,
        description,
        price: numericPrice,
        image,
        category,
        restaurantId
      }
    });

    res.status(201).json({
      success: true,
      message: "Food item added successfully",
      menuItem
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to add food item"
    });
  }
});


const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`CRAVELY API running at http://localhost:${PORT}`);
});
