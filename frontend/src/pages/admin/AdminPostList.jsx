import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "[localhost](http://localhost:5000)";

function getToken() {
  return sessionStorage.getItem("token");
}

export default function AdminPostList() {
  const [posts, setPosts] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const loadPosts = () => {
    fetch(`${API_URL}/api/blog`)
      .then((res) => res.json())
      .then((data) => setPosts(Array.isArray(data) ? data : []))
      .catch(() => setMessage("Cannot load posts."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this post?")) return;

    try {
      const res = await fetch(`${API_URL}/api/blog/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${getToken()}` },
      });

      const data = await res.json();

      if (res.ok) {
        setMessage("Post deleted successfully");
        setPosts((prev) => prev.filter((p) => p._id !== id));
      } else {
        setMessage(data.message || "Delete failed.");
      }
    } catch (err) {
      console.error(err);
      setMessage("Server error.");
    }
  };

  return (
    <div className="container mt-4">
      <h2 className="mb-3">Manage Posts</h2>

      <Link to="/admin/create" className="btn btn-success mb-3">Create New Post</Link>

      {message && <div className="alert alert-info">{message}</div>}
      {loading && <p>Loading posts...</p>}

      {!loading && posts.length === 0 && <p className="text-muted">No posts yet.</p>}

      {!loading && posts.length > 0 && (
        <table className="table table-striped table-bordered align-middle">
          <thead>
            <tr>
              <th>Title</th>
              <th>Author</th>
              <th style={{ width: "180px" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {posts.map((post) => (
              <tr key={post._id}>
                <td>{post.title}</td>
                <td>{post.author || "Anonymous"}</td>
                <td>
                  <Link to={`/admin/edit/${post._id}`} className="btn btn-sm btn-warning me-2">
                    Edit
                  </Link>
                  <button className="btn btn-sm btn-danger" onClick={() => handleDelete(post._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
