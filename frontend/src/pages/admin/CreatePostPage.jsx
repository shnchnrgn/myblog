import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const API_URL = "[localhost](http://localhost:5000)";

function getToken() {
  return sessionStorage.getItem("token");
}

export default function CreatePostPage() {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    const stored = sessionStorage.getItem("user");
    const currentUser = stored ? JSON.parse(stored) : null;

    try {
      const res = await fetch(`${API_URL}/api/blog`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({
          title,
          content,
          author: currentUser ? currentUser.username : "admin",
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Post created successfully!");
        setTitle("");
        setContent("");
        setTimeout(() => navigate("/admin/posts"), 1000);
      } else {
        setMessage(data.message || "Failed to create post.");
      }
    } catch (err) {
      console.error(err);
      setMessage("Server error.");
    } finally {
      setLoading(false);
    }
  };

  const alertClass = message.includes("success") ? "alert-success" : "alert-danger";

  return (
    <div className="container mt-4" style={{ maxWidth: "700px" }}>
      <h2 className="mb-3">Create New Post</h2>

      {message && <div className={`alert ${alertClass}`}>{message}</div>}

      <form onSubmit={handleSubmit}>
        <div className="mb-3">
          <label className="form-label fw-bold">Title</label>
          <input
            type="text"
            className="form-control"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
        </div>
        <div className="mb-3">
          <label className="form-label fw-bold">Content</label>
          <textarea
            className="form-control"
            rows="8"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            required
          ></textarea>
        </div>
        <div className="d-grid">
          <button type="submit" className="btn btn-success fw-bold" disabled={loading}>
            {loading ? "Publishing..." : "Publish Post"}
          </button>
        </div>
      </form>
    </div>
  );
}
