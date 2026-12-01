import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "http://localhost:5000";

function PostCard({ post }) {
  const preview =
    post.content && post.content.length > 120
      ? post.content.slice(0, 120) + "..."
      : post.content;

  return (
    <div className="col-md-4 mb-4">
      <div className="card shadow-sm h-100">
        <div className="card-body d-flex flex-column">
          <h5 className="card-title">{post.title}</h5>
          <p className="card-text text-muted small">
            By {post.author || "Anonymous"}
          </p>
          <p className="card-text">{preview}</p>
          <Link
            to={`/posts/${post._id}`}
            className="btn btn-outline-primary btn-sm mt-auto"
          >
            Read More
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API_URL}/api/blog`)
      .then((res) => res.json())
      .then((data) => setPosts(Array.isArray(data) ? data : []))
      .catch(() => setError("Cannot load posts. Is the backend running?"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container mt-5">
      {/* Hero Section */}
      <div className="text-center mb-5">
        <h1 className="display-4 fw-bold">Welcome to My Blog</h1>
        <p className="lead text-muted">
          Discover insights, stories, and tutorials crafted to inspire and inform.
        </p>
      </div>

      <hr className="mb-5" />

      <h3 className="mb-4">Latest Posts</h3>

      {loading && <p>Loading posts...</p>}
      {error && <div className="alert alert-warning">{error}</div>}

      {!loading && !error && posts.length === 0 && (
        <p className="text-muted">
          No posts yet. Log in as admin and create one from the dashboard.
        </p>
      )}

      <div className="row">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
    </div>
  );
}