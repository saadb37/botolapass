const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/auth");
const matchRoutes = require("./routes/matches");
const orderRoutes = require("./routes/orders");
const paymentRoutes = require("./routes/payments");
const ticketRoutes = require("./routes/tickets");
const adminRoutes = require("./routes/admin");
const clubRoutes = require("./routes/club");
const clubsRoutes = require("./routes/clubs");
const errorHandler = require("./middlewares/errorHandler");

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "1mb" })); // club logos arrive as small data URLs
app.use(morgan("dev"));

app.get("/api/v1/health", (req, res) => {
  res.json({ success: true, data: { status: "ok" } });
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/matches", matchRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/payments", paymentRoutes);
app.use("/api/v1/tickets", ticketRoutes);
app.use("/api/v1/admin", adminRoutes);
app.use("/api/v1/club", clubRoutes);
app.use("/api/v1/clubs", clubsRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use(errorHandler);

module.exports = app;
