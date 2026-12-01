import mongoose from "mongoose";
import BlogPost from "../models/blogPostModel.js";


export const getAllPosts = async (req, res) => {
  try {
    const posts = await BlogPost.find({}).sort({ createdAt: -1 });
    return res.status(200).json(posts);
  } catch (err) {
    console.error("Error fetching all posts:", err);
    return res.status(500).json({ error: "Failed to fetch posts", details: err.message });
  }
};

export const getPostById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await BlogPost.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.status(200).json(post);
  } catch (err) {
    return res.status(500).json({ error: "Failed to fetch post", details: err.message });
  }
};

export const createPost = async (req, res) => {
  try {
    const { title, content, author } = req.body;

    if (!title || !content) {
      return res.status(400).json({ message: "Title and content are required" });
    }

    const newPost = new BlogPost({
      title: title.trim(),
      content: content.trim(),
      author: author || "Anonymous",
    });

    await newPost.save();
    return res.status(201).json({ message: "Post created successfully", post: newPost });
  } catch (err) {
    return res.status(500).json({ error: "Failed to create post", details: err.message });
  }
};

export const updatePost = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, content, author } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await BlogPost.findById(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    if (title !== undefined) post.title = title.trim();
    if (content !== undefined) post.content = content.trim();
    if (author !== undefined) post.author = author.trim();

    await post.save();
    return res.status(200).json({ message: "Post updated successfully", post });
  } catch (err) {
    return res.status(500).json({ error: "Failed to update post", details: err.message });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid post ID" });
    }

    const post = await BlogPost.findByIdAndDelete(id);
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }
    return res.status(200).json({ message: "Post deleted successfully" });
  } catch (err) {
    return res.status(500).json({ error: "Failed to delete post", details: err.message });
  }
};