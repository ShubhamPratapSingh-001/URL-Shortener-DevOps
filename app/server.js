
const express = require("express");
const { createClient } = require("redis");
const crypto = require("crypto");

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Connect to Redis
const redisClient = createClient({
    url: process.env.REDIS_URL || "redis://localhost:6379"
});

redisClient.on("error", (err) => {
    console.log("Redis Error:", err);
});

// Home route
app.get("/", (req, res) => {
    res.send("URL Shortener API is running!");
});

// Create short URL
app.post("/shorten", async (req, res) => {
    try {
        const { longUrl } = req.body;

        if (!longUrl) {
            return res.status(400).json({
                error: "Please provide a URL"
            });
        }

        let parsedUrl;

        try {
            parsedUrl = new URL(longUrl);
        } catch {
            return res.status(400).json({
                error: "Invalid URL"
            });
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return res.status(400).json({
                error: "Only HTTP and HTTPS URLs are allowed"
            });
        }

        // Generate short code
        const shortCode = crypto.randomBytes(4).toString("hex");

        // Store mapping in Redis
        await redisClient.set(shortCode, longUrl);

        const shortUrl = `http://localhost:${PORT}/${shortCode}`;

        res.status(201).json({
            originalUrl: longUrl,
            shortCode: shortCode,
            shortUrl: shortUrl
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Internal server error"
        });
    }
});

// Redirect to original URL
app.get("/:code", async (req, res) => {
    try {
        const { code } = req.params;

        const originalUrl = await redisClient.get(code);

        if (!originalUrl) {
            return res.status(404).send("Short URL not found");
        }

        res.redirect(originalUrl);

    } catch (error) {
        console.error(error);
        res.status(500).send("Internal server error");
    }
});

// Start application after Redis connects
async function startServer() {
    try {
        await redisClient.connect();

        console.log("Connected to Redis!");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("Failed to connect to Redis:", error);
        process.exit(1);
    }
}

startServer();
