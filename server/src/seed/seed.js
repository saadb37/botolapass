require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Stadium = require("../models/Stadium");
const Zone = require("../models/Zone");
const Match = require("../models/Match");

async function run() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Stadium.deleteMany({}),
    Zone.deleteMany({}),
    Match.deleteMany({}),
  ]);

  const password = await bcrypt.hash("password123", 10);
  const [admin, user1, user2] = await User.create([
    { name: "Admin BotolaPass", email: "admin@botolapass.ma", phone: "0600000001", cin: "AA000001", password, role: "ADMIN" },
    { name: "Yassine Fan", email: "yassine@example.com", phone: "0600000002", cin: "BB000002", password, role: "USER" },
    { name: "Sara Fan", email: "sara@example.com", phone: "0600000003", cin: "CC000003", password, role: "USER" },
  ]);

  const [stadium1, stadium2] = await Stadium.create([
    { name: "Stade Mohammed V", city: "Casablanca", address: "Bd d'Anfa, Casablanca" },
    { name: "Stade Prince Moulay Abdellah", city: "Rabat", address: "Av. Hassan II, Rabat" },
  ]);

  const zones1 = await Zone.create([
    { stadium: stadium1._id, name: "Nord", priceMAD: 50, capacity: 500, gate: "N1" },
    { stadium: stadium1._id, name: "Sud", priceMAD: 50, capacity: 500, gate: "S1" },
    { stadium: stadium1._id, name: "Centrale", priceMAD: 120, capacity: 300, gate: "C1" },
  ]);
  const zones2 = await Zone.create([
    { stadium: stadium2._id, name: "Nord", priceMAD: 60, capacity: 600, gate: "N1" },
    { stadium: stadium2._id, name: "Sud", priceMAD: 60, capacity: 600, gate: "S1" },
    { stadium: stadium2._id, name: "Centrale", priceMAD: 150, capacity: 400, gate: "C1" },
  ]);

  const min1 = Math.min(...zones1.map((z) => z.priceMAD));
  const min2 = Math.min(...zones2.map((z) => z.priceMAD));
  const now = new Date();
  const day = 24 * 60 * 60 * 1000;

  await Match.create([
    { competition: "Botola Pro", homeTeam: "Raja CA", awayTeam: "Wydad AC", kickoffAt: new Date(now.getTime() + 2 * day), stadium: stadium1._id, status: "OPEN", minPriceMAD: min1 },
    { competition: "Botola Pro", homeTeam: "FAR Rabat", awayTeam: "FUS Rabat", kickoffAt: new Date(now.getTime() + 3 * day), stadium: stadium2._id, status: "OPEN", minPriceMAD: min2 },
    { competition: "Botola Pro", homeTeam: "RS Berkane", awayTeam: "MAS Fes", kickoffAt: new Date(now.getTime() + 5 * day), stadium: stadium2._id, status: "SCHEDULED", minPriceMAD: min2 },
    { competition: "Coupe du Trone", homeTeam: "Raja CA", awayTeam: "FAR Rabat", kickoffAt: new Date(now.getTime() + 7 * day), stadium: stadium1._id, status: "SCHEDULED", minPriceMAD: min1 },
    { competition: "Botola Pro", homeTeam: "Wydad AC", awayTeam: "HUSA", kickoffAt: new Date(now.getTime() + 9 * day), stadium: stadium1._id, status: "SCHEDULED", minPriceMAD: min1 },
    { competition: "Botola Pro", homeTeam: "OC Safi", awayTeam: "RS Berkane", kickoffAt: new Date(now.getTime() + 11 * day), stadium: stadium2._id, status: "SCHEDULED", minPriceMAD: min2 },
  ]);

  console.log("Seed done.");
  console.log("Admin login:", admin.email, "/ password123");
  console.log("User login:", user1.email, "/ password123");
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
