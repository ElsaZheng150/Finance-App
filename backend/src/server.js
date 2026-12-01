require("dotenv").config();
const mongoose = require("mongoose");
const app = require("./app");
const { cleanupGuests } = require("./services/guests");

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is required");
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    app.listen(PORT, () => console.log(`Shame Finance App API on :${PORT}`));

    console.log(
      "Mail mode:",
      process.env.BREVO_API_KEY
        ? "Brevo API"
        : process.env.SMTP_HOST
          ? "SMTP"
          : "simulated (no mail settings found)"
    );

    const clean = () => cleanupGuests().catch((e) => console.error("Guest cleanup failed", e));
    clean();
    setInterval(clean, 60 * 60 * 1000);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
