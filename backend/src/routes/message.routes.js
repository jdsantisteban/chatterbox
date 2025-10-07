const express = require("express");
const requireAuth = require("../middleware/requireAuth");
const Channel = require("../models/Channel");
const Message = require("../models/Message");

const router = express.Router();

/*
 * GET /api/channels/:id/messages
 */
router.get("/:id/messages", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;

    const ch = await Channel.findById(id).select("_id members").lean();
    if (!ch) return res.status(404).json({ error: "Channel not found" });

    const isMember = ch.members.some((m) => String(m) === req.user.id);
    if (!isMember)
      return res.status(403).json({ error: "Join the channel first" });

    const rows = await Message.find({ channelId: id })
      .sort({ timestamp: 1 })
      .populate("sender", "username")
      .lean();

    const out = rows.map((r) => ({
      id: r._id,
      channelId: r.channelId,
      content: r.content,
      timestamp: r.timestamp,
      sender: { id: r.sender?._id ?? r.sender, username: r.sender?.username },
    }));

    return res.json(out);
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

/*
 * POST /api/channels/:id/messages
 */
router.post("/:id/messages", requireAuth, async (req, res) => {
  try {
    const { id } = req.params;
    const { content } = req.body || {};

    if (!content?.trim())
      return res.status(400).json({ error: "Missing content" });

    const ch = await Channel.findById(id).select("_id members").lean();
    if (!ch) return res.status(404).json({ error: "Channel not found" });

    const isMember = ch.members.some((m) => String(m) === req.user.id);
    if (!isMember)
      return res.status(403).json({ error: "Join the channel first" });

    const msg = await Message.create({
      content: content.trim(),
      sender: req.user.id,
      channelId: id,
      timestamp: new Date(),
    });

    return res.status(201).json({
      id: msg._id,
      channelId: msg.channelId,
      content: msg.content,
      timestamp: msg.timestamp,
      sender: { id: req.user.id },
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
