require("dotenv").config()
const express = require("express")
const { MongoClient, ObjectId } = require("mongodb")

const app = express()

const PORT = process.env.PORT || 3000
const MONGO_URI = process.env.MONGO_URI
const DB_NAME = process.env.DB_NAME

app.use(express.json())

const client = new MongoClient(MONGO_URI)
let items

async function start() {
  try {
    await client.connect()
    const db = client.db(DB_NAME)
    items = db.collection("items")
    console.log("MongoDB connected (LOCAL)")
  } catch (e) {
    console.error("MongoDB error:", e.message)
    process.exit(1)
  }
}

start()

app.get("/", (req, res) => {
  res.json({ message: "API is running" })
})

app.get("/api/items", async (req, res) => {
  const data = await items.find().toArray()
  res.json(data)
})

app.get("/api/items/:id", async (req, res) => {
  try {
    const item = await items.findOne({ _id: new ObjectId(req.params.id) })
    if (!item) return res.status(404).json({ message: "Not found" })
    res.json(item)
  } catch {
    res.status(400).json({ message: "Invalid ID" })
  }
})

app.post("/api/items", async (req, res) => {
  const { name, price } = req.body
  if (!name || !price) {
    return res.status(400).json({ message: "name and price required" })
  }

  const result = await items.insertOne({ name, price })
  res.status(201).json(result)
})

app.put("/api/items/:id", async (req, res) => {
  const { name, price } = req.body
  if (!name || !price) {
    return res.status(400).json({ message: "name and price required" })
  }

  const result = await items.updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: { name, price } }
  )

  if (!result.matchedCount) {
    return res.status(404).json({ message: "Not found" })
  }

  res.json({ message: "Updated" })
})

app.patch("/api/items/:id", async (req, res) => {
  const result = await items.updateOne(
    { _id: new ObjectId(req.params.id) },
    { $set: req.body }
  )

  if (!result.matchedCount) {
    return res.status(404).json({ message: "Not found" })
  }

  res.json({ message: "Updated" })
})

app.delete("/api/items/:id", async (req, res) => {
  const result = await items.deleteOne({ _id: new ObjectId(req.params.id) })
  if (!result.deletedCount) {
    return res.status(404).json({ message: "Not found" })
  }
  res.status(204).end()
})

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})