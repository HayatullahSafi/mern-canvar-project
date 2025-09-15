const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");
const path = require("path");

dotenv.config();

const app = express();
const port = process.env.PORT || 3000; // Corrected: Using your original port assignment

// Database connection
const dbconnet = async () => {
  try {
    if (process.env.NODE_ENV === "local") {
      await mongoose.connect(process.env.LOCAL_DB_URI);
      console.log("Local Database is connected successfully!");
    } else {
      await mongoose.connect(process.env.MONGOD_URI);
      console.log("Production Database is connected successfully!");
    }
  } catch (error) {
    console.log("Database connection error:", error);
  }
};
dbconnet();

// Middleware
app.use(express.json());

// CORS configuration
if (process.env.NODE_ENV === "local") {
  app.use(
    cors({
      origin: "http://localhost:3000", // This matches your port assignment
      credentials: true,
    })
  );
} else {
  app.use(cors({ credentials: true }));
}

// API routes would typically go here
// Example:
// app.use("/api/users", require("./routes/users"));

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "OK", timestamp: new Date().toISOString() });
});

// IMPORTANT: The order of these middleware matters!
// Static files should be served before the catch-all route

// For production environment
if (process.env.NODE_ENV === "production") {
  // Serve static files from the dist directory
  app.use(express.static(path.join(__dirname, "./frontend/dist")));

  // Catch-all route for SPA routing - MUST BE THE LAST ROUTE
  // Try these alternatives if one doesn't work:

  // Option 1: Standard approach (should work in most Express versions)
  // Replace the catch-all route with this:
  app.get(/^\/(.*)$/, (req, res) => {
    res.sendFile(path.resolve(__dirname, "./frontend/dist/index.html"));
  });

  // If that doesn't work, try Option 2:
  // app.get(/.*/, (req, res) => {
  //   res.sendFile(path.join(__dirname, "./frontend/dist/index.html"));
  // });

  // Or Option 3:
  // app.get("/*", (req, res) => {
  //   res.sendFile(path.join(__dirname, "./frontend/dist/index.html"));
  // });
}

// For local development, add a basic route
if (process.env.NODE_ENV === "local") {
  app.get("/", (req, res) => {
    res.send("Server is running in local mode on port " + port);
  });
}

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send("Something broke!");
});

// 404 handler for undefined routes
app.use((req, res) => {
  res.status(404).send("Route not found");
});

// Start server
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});
