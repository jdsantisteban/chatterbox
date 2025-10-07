const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const readline = require("readline");

const User = require("../src/models/User");
const Channel = require("../src/models/Channel");
const Message = require("../src/models/Message");

async function wipe() {
  const uri = process.env.MONGO_URI;
  if (!uri) throw new Error("Missing MONGO_URI in .env");

  await mongoose.connect(uri);

  const before = {
    users: await User.countDocuments(),
    channels: await Channel.countDocuments(),
    messages: await Message.countDocuments(),
  };

  console.log("[reset] Current counts:", before);

  await Promise.all([
    User.deleteMany({}),
    Channel.deleteMany({}),
    Message.deleteMany({}),
  ]);

  const after = {
    users: await User.countDocuments(),
    channels: await Channel.countDocuments(),
    messages: await Message.countDocuments(),
  };

  console.log("[reset] After wipe:", after);
  await mongoose.disconnect();
}

async function main() {
  const force =
    process.argv.includes("--yes") || process.env.RESET_FORCE === "1";

  if (force) {
    await wipe()
      .then(() => process.exit(0))
      .catch((err) => {
        console.error("[reset] Error:", err.message || err);
        process.exit(1);
      });
    return;
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  rl.question(
    `This will permanently delete ALL users, channels, and messages from ${process.env.MONGO_URI}\n` +
      `Type EXACTLY "DELETE" to proceed: `,
    async (answer) => {
      rl.close();
      if (answer !== "DELETE") {
        console.log("[reset] Aborted.");
        process.exit(0);
      }
      try {
        await wipe();
        console.log("[reset] ✅ Done.");
        process.exit(0);
      } catch (err) {
        console.error("[reset] Error:", err.message || err);
        process.exit(1);
      }
    }
  );
}

main();
