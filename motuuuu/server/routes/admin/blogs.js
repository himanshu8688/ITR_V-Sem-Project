const express = require("express");
const Blog = require("../../models/Blog");
const router = express.Router();

// Create new blog
router.post("/create", async (req, res) => {
  try {
    const { title, content, status } = req.body;
    const newBlog = await Blog.create({ title, content, status });
    res.status(201).json({ success: true, data: newBlog });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Error creating blog" });
  }
});

// Get all blogs
router.get("/", async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: blogs });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching blogs" });
  }
});

module.exports = router;
