require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const connectDB = require("../config/db");
const User = require("../models/User");
const Stadium = require("../models/Stadium");
const Club = require("../models/Club");
const Zone = require("../models/Zone");
const Match = require("../models/Match");
const Order = require("../models/Order");
const Payment = require("../models/Payment");
const Ticket = require("../models/Ticket");
const { generateReference } = require("../utils/ctmReference");
const { signPayload, VERSION } = require("../utils/qr");

// deterministic PRNG so demo data is stable-ish between runs
let _s = 20260101;
function rnd() {
  _s |= 0;
  _s = (_s + 0x6d2b79f5) | 0;
  let t = Math.imul(_s ^ (_s >>> 15), 1 | _s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const rint = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pickOne = (arr) => arr[Math.floor(rnd() * arr.length)];

const MIN = 60 * 1000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

// One club = one stadium = one login. side/centre = ticket prices, capSide/capCentre = seats.
const CLUBS = [
  { key: "raja", name: "Raja CA", short: "RCA", email: "raja@botolapass.ma", stadium: { name: "Stade Mohammed V", city: "Casablanca", address: "Bd Bir Anzarane, Maârif, Casablanca" }, side: 30, centre: 120, capSide: 3000, capCentre: 1500 },
  { key: "wydad", name: "Wydad AC", short: "WAC", email: "wydad@botolapass.ma", stadium: { name: "Complexe Père Jégo", city: "Casablanca", address: "Quartier Père Jégo, Casablanca" }, side: 30, centre: 120, capSide: 2200, capCentre: 1100 },
  { key: "far", name: "AS FAR", short: "FAR", email: "far@botolapass.ma", stadium: { name: "Complexe Sportif Prince Moulay Abdellah", city: "Rabat", address: "Av. Mohammed VI, Souissi, Rabat" }, side: 40, centre: 150, capSide: 2500, capCentre: 1200 },
  { key: "fus", name: "FUS Rabat", short: "FUS", email: "fus@botolapass.ma", stadium: { name: "Stade Moulay Hassan", city: "Rabat", address: "Hay Riad, Rabat" }, side: 30, centre: 110, capSide: 1500, capCentre: 800 },
  { key: "berkane", name: "RS Berkane", short: "RSB", email: "berkane@botolapass.ma", stadium: { name: "Stade Municipal de Berkane", city: "Berkane", address: "Centre-ville, Berkane" }, side: 25, centre: 100, capSide: 1500, capCentre: 700 },
  { key: "irt", name: "IR Tanger", short: "IRT", email: "irtanger@botolapass.ma", stadium: { name: "Stade Ibn Batouta", city: "Tanger", address: "Route de Rabat, Tanger" }, side: 25, centre: 100, capSide: 2000, capCentre: 1000 },
  { key: "ocs", name: "OC Safi", short: "OCS", email: "safi@botolapass.ma", stadium: { name: "Stade El Massira", city: "Safi", address: "Route d'Essaouira, Safi" }, side: 20, centre: 100, capSide: 800, capCentre: 600 },
  { key: "mas", name: "MAS Fès", short: "MAS", email: "mas@botolapass.ma", stadium: { name: "Stade de Fès", city: "Fès", address: "Route d'Imouzzer, Fès" }, side: 25, centre: 110, capSide: 1800, capCentre: 900 },
  { key: "husa", name: "Hassania Agadir", short: "HUSA", email: "hassania@botolapass.ma", stadium: { name: "Stade Adrar", city: "Agadir", address: "Quartier Adrar, Agadir" }, side: 30, centre: 120, capSide: 2200, capCentre: 1000 },
  { key: "mat", name: "Moghreb Tétouan", short: "MAT", email: "tetouan@botolapass.ma", stadium: { name: "Stade Saniat Rmel", city: "Tétouan", address: "Saniat Rmel, Tétouan" }, side: 20, centre: 90, capSide: 1500, capCentre: 700 },
];

const BOTOLA = "Botola Pro Inwi";
const COUPE = "Coupe du Trône";

// Official crest stored locally as a data URL (accepted by utils/logo.js).
const logoOf = (key) =>
  `data:image/png;base64,${fs.readFileSync(path.join(__dirname, "logos", `${key}.png`)).toString("base64")}`;

// local Morocco time (UTC+1) for a day offset from now
function at(dayOffset, hour, minute = 0) {
  const d = new Date(Date.now() + dayOffset * DAY);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), hour - 1, minute));
}

const FANS = [
  ["Yassine Benali", "yassine@example.com"],
  ["Sara El Idrissi", "sara@example.com"],
  ["Mehdi Tazi", "mehdi.tazi@example.com"],
  ["Imane Alaoui", "imane.alaoui@example.com"],
  ["Youssef Bennani", "youssef.bennani@example.com"],
  ["Khadija Chraibi", "khadija.chraibi@example.com"],
  ["Hamza Fassi", "hamza.fassi@example.com"],
  ["Salma Berrada", "salma.berrada@example.com"],
  ["Anas Lahlou", "anas.lahlou@example.com"],
  ["Hajar Ouazzani", "hajar.ouazzani@example.com"],
  ["Omar Skalli", "omar.skalli@example.com"],
  ["Nada Cherkaoui", "nada.cherkaoui@example.com"],
];

async function run() {
  await connectDB();

  await Promise.all([
    User.deleteMany({}),
    Stadium.deleteMany({}),
    Club.deleteMany({}),
    Zone.deleteMany({}),
    Match.deleteMany({}),
    Order.deleteMany({}),
    Payment.deleteMany({}),
    Ticket.deleteMany({}),
  ]);

  // ---- users
  const password = await bcrypt.hash("password123", 10);
  const phone = (n) => `+2126000000${String(n).padStart(2, "0")}`;
  const userDocs = [
    { name: "Admin BotolaPass", email: "admin@botolapass.ma", phone: phone(1), cin: "AA100001", password, role: "ADMIN" },
    ...FANS.map(([name, email], i) => ({
      name,
      email,
      phone: phone(i + 2),
      cin: `${String.fromCharCode(66 + i)}${String.fromCharCode(66 + i)}${200000 + i + 1}`,
      password,
      role: "USER",
    })),
  ];
  const users = await User.create(userDocs);
  const fans = users.filter((u) => u.role === "USER");
  const yassine = users.find((u) => u.email === "yassine@example.com");

  // ---- clubs: stadium, zones and one login each
  const stadiumDocs = await Stadium.create(CLUBS.map((c) => c.stadium));
  const C = {};
  const zonesByClub = {};
  const clubDocs = [];
  for (let i = 0; i < CLUBS.length; i++) {
    const def = CLUBS[i];
    const st = stadiumDocs[i];
    zonesByClub[def.key] = await Zone.create([
      { stadium: st._id, name: "Nord", priceMAD: def.side, capacity: def.capSide, gate: "N1" },
      { stadium: st._id, name: "Sud", priceMAD: def.side, capacity: def.capSide, gate: "S1" },
      { stadium: st._id, name: "Centrale", priceMAD: def.centre, capacity: def.capCentre, gate: "C1" },
    ]);
    C[def.key] = await Club.create({ name: def.name, short: def.short, stadium: st._id, logo: logoOf(def.key) });
    clubDocs.push(C[def.key]);
  }
  await User.create(
    CLUBS.map((def, i) => ({
      name: `Compte ${def.name}`,
      email: def.email,
      phone: `+2125000000${String(i + 1).padStart(2, "0")}`,
      cin: `CL${100001 + i}`,
      password,
      role: "CLUB",
      club: C[def.key]._id,
    }))
  );
  const clubByName = Object.fromEntries(CLUBS.map((d) => [d.name, d]));
  const minPrice = (key) => Math.min(...zonesByClub[key].map((z) => z.priceMAD));

  // ---- matches
  const now = Date.now();
  // The home team owns the match and plays in its own stadium.
  const M = (competition, homeTeam, awayTeam, kickoffAt, status) => {
    const def = clubByName[homeTeam];
    const club = C[def.key];
    return { competition, homeTeam, awayTeam, kickoffAt, club: club._id, stadium: club.stadium, status, minPriceMAD: minPrice(def.key), _key: def.key };
  };
  // Exactly 10 matches between the 10 clubs; each club hosts one at its own stadium.
  const defs = [
    M(BOTOLA, "Raja CA", "Wydad AC", new Date(now + 3 * HOUR), "OPEN"),
    M(BOTOLA, "AS FAR", "FUS Rabat", new Date(now + 30 * HOUR), "OPEN"),
    M(BOTOLA, "Wydad AC", "RS Berkane", at(3, 20), "OPEN"),
    M(BOTOLA, "IR Tanger", "Moghreb Tétouan", at(5, 18, 30), "OPEN"),
    M(BOTOLA, "OC Safi", "Hassania Agadir", at(7, 16), "OPEN"),
    M(COUPE, "MAS Fès", "Raja CA", at(9, 20), "OPEN"),
    M(BOTOLA, "Hassania Agadir", "AS FAR", at(12, 16), "SCHEDULED"),
    M(COUPE, "RS Berkane", "Wydad AC", at(15, 20), "SCHEDULED"),
    M(BOTOLA, "FUS Rabat", "IR Tanger", at(18, 18, 30), "SCHEDULED"),
    M(BOTOLA, "Moghreb Tétouan", "OC Safi", at(21, 20), "SCHEDULED"),
  ];
  const matches = await Match.create(defs.map(({ _key, ...d }) => d));
  matches.forEach((m, i) => (m._key = defs[i]._key));
  const [mSoon, mTomorrow, mThird] = matches;

  // ---- orders / payments / tickets
  const orders = [];
  const payments = [];
  const tickets = [];
  const taken = new Map(); // "matchId:zoneId" -> seats taken (stock is per match and zone)
  const seatCounter = new Map();
  const zoneOf = (m, name) => zonesByClub[m._key].find((z) => z.name === name);
  const key = (m, z) => `${m._id}:${z._id}`;
  const room = (m, z) => z.capacity - (taken.get(key(m, z)) || 0);

  function addOrder({ user, match, zone, quantity, status, createdAt, expiresAt }) {
    const _id = new mongoose.Types.ObjectId();
    const { reference, agencyCode } = generateReference();
    taken.set(key(match, zone), (taken.get(key(match, zone)) || 0) + quantity);
    orders.push({
      _id, user: user._id, match: match._id, zone: zone._id, quantity,
      unitPriceMAD: zone.priceMAD, totalMAD: zone.priceMAD * quantity,
      status, expiresAt: expiresAt || new Date(createdAt.getTime() + 15 * MIN),
      createdAt, updatedAt: createdAt,
    });
    const payStatus = status === "CONFIRMED" ? "CONFIRMED" : status === "CANCELLED" || status === "FAILED" ? "FAILED" : "PENDING";
    const paidAt = status === "CONFIRMED" ? new Date(createdAt.getTime() + rint(2, 10) * MIN) : undefined;
    payments.push({
      order: _id, method: "CTM", reference, agencyCode, status: payStatus, paidAt,
      createdAt, updatedAt: paidAt || createdAt,
    });
    if (status === "CONFIRMED") {
      for (let i = 0; i < quantity; i++) {
        const n = (seatCounter.get(key(match, zone)) || 0) + 1;
        seatCounter.set(key(match, zone), n);
        const tid = new mongoose.Types.ObjectId();
        tickets.push({
          _id: tid, order: _id, user: user._id, match: match._id, zone: zone._id,
          seat: `${zone.name}-${n}`, gate: zone.gate,
          status: match.status === "FINISHED" ? "USED" : "VALID",
          qrPayload: signPayload({ ticketId: String(tid), matchId: String(match._id), orderId: String(_id), version: VERSION }),
          createdAt: paidAt, updatedAt: paidAt,
        });
      }
    }
  }

  // guaranteed demo tickets for yassine
  addOrder({ user: yassine, match: mSoon, zone: zoneOf(mSoon, "Centrale"), quantity: 2, status: "CONFIRMED", createdAt: new Date(now - 2 * DAY) });
  addOrder({ user: yassine, match: mTomorrow, zone: zoneOf(mTomorrow, "Nord"), quantity: 3, status: "CONFIRMED", createdAt: new Date(now - 1 * DAY - 3 * HOUR) });
  addOrder({ user: yassine, match: mThird, zone: zoneOf(mThird, "Sud"), quantity: 1, status: "CONFIRMED", createdAt: new Date(now - 6 * DAY) });

  // ~60 confirmed orders over the last 13 days (inside the 14-day stats window)
  const weights = matches.map((m, i) => (i <= 2 ? 4 : i <= 5 ? 3 : 1));
  const bag = matches.flatMap((m, i) => Array(weights[i]).fill(m));
  const zoneNames = ["Nord", "Sud", "Centrale", "Nord", "Sud"];
  let confirmed = 3;
  while (confirmed < 60) {
    const match = pickOne(bag);
    const zone = zoneOf(match, pickOne(zoneNames));
    const quantity = rint(1, 4);
    if (room(match, zone) < quantity) continue;
    const earliest = now - 13 * DAY + 30 * MIN;
    const latest = Math.min(now - 20 * MIN, match.kickoffAt.getTime() - HOUR);
    if (latest <= earliest) continue;
    // bias toward recent days
    const createdAt = new Date(earliest + Math.pow(rnd(), 0.7) * (latest - earliest));
    addOrder({ user: pickOne(fans), match, zone, quantity, status: "CONFIRMED", createdAt });
    confirmed++;
  }

  // non-confirmed orders
  const open = matches.slice(1, 8);
  const extra = (status, count, mkDates) => {
    for (let i = 0; i < count; i++) {
      const match = pickOne(open);
      const zone = zoneOf(match, pickOne(zoneNames));
      const quantity = rint(1, 3);
      if (room(match, zone) < quantity) continue;
      const { createdAt, expiresAt } = mkDates();
      addOrder({ user: pickOne(fans), match, zone, quantity, status, createdAt, expiresAt });
    }
  };
  extra("PENDING", 3, () => {
    const createdAt = new Date(now - rint(1, 8) * MIN);
    return { createdAt, expiresAt: new Date(now + rint(4, 12) * MIN) };
  });
  extra("CANCELLED", 4, () => ({ createdAt: new Date(now - rint(1, 9) * DAY - rint(0, 12) * HOUR) }));
  extra("EXPIRED", 4, () => ({ createdAt: new Date(now - rint(1, 9) * DAY - rint(0, 12) * HOUR) }));
  extra("FAILED", 1, () => ({ createdAt: new Date(now - rint(1, 5) * DAY) }));

  await Order.insertMany(orders);
  await Payment.insertMany(payments);
  await Ticket.insertMany(tickets);

  const cnt = (s) => orders.filter((o) => o.status === s).length;
  console.log(
    `Seed done: ${users.length} users, ${clubDocs.length} clubs, ${matches.length} matches, ` +
      `${orders.length} orders (${cnt("CONFIRMED")} confirmed, ${cnt("PENDING")} pending, ${cnt("CANCELLED")} cancelled, ` +
      `${cnt("EXPIRED")} expired, ${cnt("FAILED")} failed), ${tickets.length} tickets.`
  );
  console.log("Demo logins (password: password123):");
  console.log("  Super-admin:", "admin@botolapass.ma");
  console.log("  Clubs      :", CLUBS.map((c) => c.email).join(", "));
  console.log("  Fan  :", "yassine@example.com (tickets for the match in ~3h and ~30h)");
  console.log("  Fan  :", "sara@example.com");
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
