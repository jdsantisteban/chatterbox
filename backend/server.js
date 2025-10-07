const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

// routes
app.use("/api/auth", require("./src/routes/auth.routes"));
app.use("/api/channels", require("./src/routes/channel.routes"));
app.use("/api/channels", require("./src/routes/message.routes"));

app.get("/health", (_, res) => res.json({ ok: true }));

// start
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    app.listen(process.env.PORT || 4000, () =>
      console.log(`[chatterbox] API on ${process.env.PORT || 4000}`)
    );
  })
  .catch((err) => {
    console.error("Mongo error:", err);
    process.exit(1);
  });

module.exports = app;
