const express = require("express");
const mongoose = require("mongoose");
const requireAuth = require("../middleware/requireAuth");
const Channel = require("../models/Channel");
const User = require("../models/User");

const router = express.Router();

/*
 * POST /api/channels
 */
router.post("/", requireAuth, async (req, res) => {
  try {
    const { name, description = "" } = req.body || {};
    if (!name?.trim()) return res.status(400).json({ error: "Missing name" });

    const exists = await Channel.findOne({ name: name.trim() });
    if (exists)
      return res.status(409).json({ error: "Channel already exists" });

    const ch = await Channel.create({
      name: name.trim(),
      description: description.trim(),
      members: [],
      createdBy: new mongoose.Types.ObjectId(req.user.id),
    });

    return res.status(201).json({
      id: ch._id,
      name: ch.name,
      description: ch.description,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

/*
 * GET /api/channels/public
 */
router.get("/public", requireAuth, async (_req, res) => {
  try {
    const rows = await Channel.find({})
      .sort({ name: 1 })
      .select("_id name description")
      .lean();

    return res.json(
      rows.map((r) => ({
        id: r._id,
        name: r.name,
        description: r.description || "",
      }))
    );
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

/*
 * POST /api/channels/:id/join
 */
router.post("/:id/join", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const ch = await Channel.findById(id);
    if (!ch) return res.status(401).json({ error: "Channel not found" });

    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ error: "User not found" });

    const uid = String(user._id);
    const alreadyMember = ch.members.some((m) => String(m) === uid);
    if (!alreadyMember) {
      ch.members.push(user._id);
      await ch.save();
    }

    const alreadyJoined = user.joinedChannels.some(
      (c) => String(c) === String(ch._id)
    );
    if (!alreadyJoined) {
      user.joinedChannels.push(ch._id);
      await user.save();
    }

    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

/*
 * GET /api/channels/:id
 */
router.get("/:id", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const ch = await Channel.findById(id)
      .select("_id name description members")
      .populate("members", "username")
      .lean();

    if (!ch) return res.status(401).json({ error: "Channel not found" });

    return res.json({
      id: ch._id,
      name: ch.name,
      description: ch.description || "",
      members: (ch.members || []).map((m) => ({
        id: m._id,
        username: m.username,
      })),
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
