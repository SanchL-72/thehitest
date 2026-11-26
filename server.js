const express = require("express");
const { MongoClient } = require("mongodb");
const path = require("path");

const app = express();
const PORT = 3000;

// MongoDB configuration
const MONGO_URI =
    process.env.MONGO_URI || "mongodb://127.0.0.1:27017";

const DATABASE_NAME = "Coloryourmind";
const COLLECTION_NAME = "entries";

const ALLOWED_COLORS = [
    "#f75151",
    "#ffa154",
    "#ffeb8b",
    "#9adca0",
    "#585eb2",
    "#b072c7",
    "#ffa2da",
    "#4c4848",
    "#e6e6e6"
];

app.use(express.json({ limit: "10kb" }));
app.use(express.static(path.join(__dirname)));

let entriesCollection;
let mongoClient;

// Connect to MongoDB
async function connectDatabase() {

    mongoClient = new MongoClient(MONGO_URI);

    await mongoClient.connect();

    console.log("MongoDB connection established.");

    const database = mongoClient.db(DATABASE_NAME);

    console.log("DATABASE BEING USED:", database.databaseName);

    // Check existing collections without creating an index
    const collections = await database
        .listCollections()
        .toArray();

    console.log(
        "EXISTING COLLECTIONS:",
        collections.map(c => c.name)
    );

    entriesCollection = database.collection(COLLECTION_NAME);

    console.log("Connected to MongoDB successfully!");
    console.log("Database:", DATABASE_NAME);
    console.log("Collection:", COLLECTION_NAME);
}

// POST: Save an entry
app.post("/api/entries", async (req, res) => {

    try {

        const { color, note = "" } = req.body;

        if (!ALLOWED_COLORS.includes(color)) {
            return res.status(400).json({
                message: "Please select a valid colour."
            });
        }

        if (typeof note !== "string" || note.length > 2000) {
            return res.status(400).json({
                message: "Your note must be 2000 characters or fewer."
            });
        }

        const newEntry = {
            color,
            note: note.trim(),
            createdAt: new Date()
        };

        const result = await entriesCollection.insertOne(newEntry);

        res.status(201).json({
            message: "Entry saved successfully!",
            id: result.insertedId
        });

    } catch (error) {

        console.error("Save error:", error);

        res.status(500).json({
            message: "Unable to save your entry."
        });

    }
});

// GET: Retrieve saved entries
app.get("/api/entries", async (req, res) => {

    try {

        const entries = await entriesCollection
            .find({})
            .sort({ createdAt: -1 })
            .limit(100)
            .toArray();

        res.status(200).json(entries);

    } catch (error) {

        console.error("Retrieval error:", error);

        res.status(500).json({
            message: "Unable to retrieve entries."
        });

    }
});

// Handle invalid API requests
app.use("/api", (req, res) => {

    res.status(404).json({
        message: "API endpoint not found."
    });

});

// Start server
async function startServer() {

    try {

        await connectDatabase();

        app.listen(PORT, () => {
            console.log(
                `Color Your Mind is running at http://localhost:${PORT}`
            );
        });

    } catch (error) {

        console.error("Server startup failed:", error);

        if (mongoClient) {
            await mongoClient.close();
        }

        process.exit(1);

    }

}

startServer();