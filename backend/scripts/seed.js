// backend/scripts/seed.js
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const User = require("../src/models/User");
const Channel = require("../src/models/Channel");

(async () => {
  try {
    const uri = process.env.MONGO_URI;
    if (!uri) throw new Error("Missing MONGO_URI");
    await mongoose.connect(uri);

    // Seed data
    const username = "demo";
    const email = "demo@example.com";
    const plain = "Passw0rd!";
    const hash = await bcrypt.hash(plain, 10);

    // Ensure user
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({
        username,
        email,
        password: hash,
        joinedChannels: [],
      });
      console.log(`[seed] Created user: ${username} / ${email}`);
    } else {
      console.log(`[seed] User already exists: ${email}`);
    }

    // Ensure channel
    let channel = await Channel.findOne({ name: "general" });
    if (!channel) {
      channel = await Channel.create({
        name: "GreatLearning",
        description: "Only for GreatLearning students",
        members: [],
        createdBy: user._id,
      });
      console.log(`[seed] Created channel: #GreatLearning`);
    } else {
      console.log(`[seed] Channel already exists: #GreatLearning`);
    }

    // Link membership (both sides)
    const uid = String(user._id);
    const cid = String(channel._id);

    if (!channel.members.some((m) => String(m) === uid)) {
      channel.members.push(user._id);
      await channel.save();
      console.log(`[seed] Added ${username} to #general members`);
    }

    if (!user.joinedChannels.some((c) => String(c) === cid)) {
      user.joinedChannels.push(channel._id);
      await user.save();
      console.log(`[seed] Added #general to ${username}.joinedChannels`);
    }

    console.log("\n✅ Seed complete.");
    console.log(`   Login email: ${email}`);
    console.log(`   Password   : ${plain}\n`);

    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    console.error("[seed] Error:", err.message || err);
    process.exit(1);
  }
})();
