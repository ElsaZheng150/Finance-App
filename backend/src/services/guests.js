const User = require("../models/User");
const Transaction = require("../models/Transaction");
const Loan = require("../models/Loan");
const Contact = require("../models/Contact");
const ShameLog = require("../models/ShameLog");

async function seedGuest(userId) {
  const now = new Date();
  const day = (d) =>
    new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), Math.min(d, now.getUTCDate())));

  const rows = [
    ["income", "Job", 620, "Campus library shift", 1],
    ["income", "Financial aid", 400, "Aid refund", 1],
    ["income", "Family", 100, "Care package", 5],
    ["expense", "Rent", 450, "Share of rent", 1],
    ["expense", "Food", 180, "Groceries and dining hall", 3],
    ["expense", "Textbooks", 85, "Chem textbook", 4],
    ["expense", "Transport", 40, "Bus pass", 4],
    ["expense", "Fun", 65, "Concert ticket", 6],
    ["expense", "Subscriptions", 25, "Streaming and music", 7],
    ["expense", "Clothes", 90, "Jacket", 8],
  ];

  await Transaction.insertMany(
    rows.map(([type, category, amount, note, d]) => ({
      user: userId, type, category, amount, note, date: day(d),
    }))
  );
  await Loan.insertMany([
    { user: userId, name: "Direct Subsidized", type: "federal", balance: 8500, apr: 5.5, minPayment: 95 },
    { user: userId, name: "Private loan", type: "private", balance: 4200, apr: 7.9, minPayment: 60 },
  ]);
  await Contact.insertMany([
    { user: userId, name: "Mom (demo)", email: "mom@example.com" },
    { user: userId, name: "Roommate (demo)", email: "roommate@example.com" },
  ]);
}

async function cleanupGuests() {
  const expired = await User.find({ isGuest: true, guestExpiresAt: { $lt: new Date() } }, "_id");
  if (!expired.length) return 0;
  const ids = expired.map((u) => u._id);
  await Promise.all([
    Transaction.deleteMany({ user: { $in: ids } }),
    Loan.deleteMany({ user: { $in: ids } }),
    Contact.deleteMany({ user: { $in: ids } }),
    ShameLog.deleteMany({ user: { $in: ids } }),
  ]);
  await User.deleteMany({ _id: { $in: ids } });
  return ids.length;
}

module.exports = { seedGuest, cleanupGuests };