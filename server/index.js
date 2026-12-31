require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const { MongoClient, ObjectId } = require("mongodb");
const { z } = require("zod");

const app = express();
const PORT = Number(process.env.PORT || 4000);
const allowedOrigins = (process.env.CLIENT_ORIGIN || "").split(",").map(x => x.trim()).filter(Boolean);
app.use(helmet());
app.use(cors({ origin(origin, callback) {
  if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error("Origin not allowed by CORS"));
}, credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use("/api", rateLimit({ windowMs: 60_000, limit: 120, standardHeaders: "draft-7", legacyHeaders: false }));

let db;
const packageQuery = z.object({
  search: z.string().trim().max(100).optional(),
  category: z.string().trim().max(60).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  sort: z.enum(["price_asc", "price_desc", "newest"]).default("newest"),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(30).default(9)
});
const bookingSchema = z.object({
  packageId: z.string().min(1),
  eventDate: z.coerce.date(),
  location: z.string().trim().min(3).max(250),
  guestCount: z.number().int().min(1).max(10000),
  specialRequirements: z.string().trim().max(1500).optional().default("")
});

// TODO: Replace this temporary guard with BetterAuth session/JWT verification.
// Never trust a role or user id supplied in a request body.
function requireAuth(req, res, next) {
  return res.status(501).json({ error: "Authentication is not configured. Integrate BetterAuth JWT verification before enabling protected routes." });
}
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: "Forbidden" });
    next();
  };
}
app.get("/api/health", (_req, res) => res.json({ ok: true, service: "caterpro-api", database: db ? "connected" : "disconnected" }));

app.get("/api/packages", async (req, res, next) => {
  try {
    if (!db) return res.status(503).json({ error: "Database is not connected" });
    const parsed = packageQuery.safeParse(req.query);
    if (!parsed.success) return res.status(400).json({ error: "Invalid filters", details: parsed.error.flatten() });
    const { search, category, minPrice, maxPrice, sort, page, limit } = parsed.data;
    const filter = { published: true };
    if (category && category !== "All") filter.category = category;
    if (search) filter.name = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.pricePerPerson = {};
      if (minPrice !== undefined) filter.pricePerPerson.$gte = minPrice;
      if (maxPrice !== undefined) filter.pricePerPerson.$lte = maxPrice;
    }
    const sortSpec = sort === "price_asc" ? { pricePerPerson: 1 } : sort === "price_desc" ? { pricePerPerson: -1 } : { createdAt: -1 };
    const collection = db.collection("packages");
    const [items, total] = await Promise.all([
      collection.find(filter).sort(sortSpec).skip((page - 1) * limit).limit(limit).project({ managerId: 0 }).toArray(),
      collection.countDocuments(filter)
    ]);
    res.json({ items, total, page, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

app.post("/api/bookings", requireAuth, async (req, res, next) => {
  try {
    if (!db) return res.status(503).json({ error: "Database is not connected" });
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: "Invalid booking details", details: parsed.error.flatten() });
    const input = parsed.data;
    if (input.eventDate <= new Date()) return res.status(400).json({ error: "Event date must be in the future" });
    if (!ObjectId.isValid(input.packageId)) return res.status(400).json({ error: "Invalid package id" });
    const pack = await db.collection("packages").findOne({ _id: new ObjectId(input.packageId), published: true });
    if (!pack) return res.status(404).json({ error: "Package not found" });
    if (input.guestCount < pack.minimumGuests) return res.status(400).json({ error: `This package requires at least ${pack.minimumGuests} guests` });
    // Price is always read from MongoDB, never from the client request.
    const totalAmount = Number(pack.pricePerPerson) * input.guestCount;
    const booking = {
      customerId: req.user.id, managerId: pack.managerId, packageId: pack._id,
      packageSnapshot: { name: pack.name, pricePerPerson: pack.pricePerPerson, menuItems: pack.menuItems || [] },
      eventDate: input.eventDate, location: input.location, guestCount: input.guestCount,
      specialRequirements: input.specialRequirements, totalAmount,
      bookingStatus: "Pending", paymentStatus: "Pending", createdAt: new Date()
    };
    const result = await db.collection("bookings").insertOne(booking);
    res.status(201).json({ id: result.insertedId, totalAmount, bookingStatus: booking.bookingStatus, paymentStatus: booking.paymentStatus });
  } catch (err) { next(err); }
});

app.use((err, _req, res, _next) => {
  console.error(err.message);
  if (err.message === "Origin not allowed by CORS") return res.status(403).json({ error: "Origin not allowed" });
  res.status(500).json({ error: "Unexpected server error" });
});

async function start() {
  if (!process.env.MONGODB_URI) {
    console.warn("MONGODB_URI is missing; API will start in disconnected mode.");
  } else {
    const client = new MongoClient(process.env.MONGODB_URI);
    await client.connect();
    db = client.db(process.env.MONGODB_DB || "caterpro");
    console.log("MongoDB connected");
  }
  app.listen(PORT, () => console.log(`CaterPro API listening on ${PORT}`));
}
start().catch(err => { console.error("Startup failed:", err.message); process.exit(1); });
