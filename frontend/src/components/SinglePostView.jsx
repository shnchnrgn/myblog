import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

const API_URL = "http://localhost:5000";

export default function SinglePostView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);

    fetch(`${API_URL}/api/blog/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error("Post not found");
        return res.json();
      })
      .then((data) => setPost(data))
      .catch(() => setPost(null))
      .finally(() => setLoading(false));

    fetch(`${API_URL}/api/comments/${id}`)
      .then((res) => res.json())
      .then((data) => setComments(Array.isArray(data) ? data : []))
      .catch(() => setComments([]));
  }, [id]);

  function addComment() {
    const stored = sessionStorage.getItem("user");
    const currentUser = stored ? JSON.parse(stored) : null;
    const token = sessionStorage.getItem("token");
    const commenter = currentUser ? currentUser.username : "guest";

    const headers = { "Content-Type": "application/json" };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    fetch(`${API_URL}/api/comments`, {
      method: "POST",
      headers,
      body: JSON.stringify({ postId: id, user: commenter, text: text }),
    })
      .then((res) => res.json())
      .then(() => {
        fetch(`${API_URL}/api/comments/${id}`)
          .then((res) => res.json())
          .then((data) => setComments(Array.isArray(data) ? data : []));
        setText("");
      })
      .catch((err) => console.error("Error posting comment:", err));
  }

  if (loading) return <p className="container mt-4">Loading...</p>;

  if (!post) {
    return (
      <div className="container mt-4">
        <h2>Post not found</h2>
        <button className="btn btn-secondary mt-2" onClick={() => navigate("/home")}>
          Back to Home
        </button>
      </div>
    );
  }

  return (
    <div className="container mt-4">
      <button className="btn btn-outline-secondary btn-sm mb-3" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <h2>{post.title}</h2>
      <p className="text-muted">
        By {post.author || "Anonymous"} •{" "}
        {post.createdAt ? new Date(post.createdAt).toLocaleDateString() : ""}
      </p>

      <p>{post.content}</p>

      <hr />
      <h4>Comments</h4>

      {comments.length === 0 ? (
        <p className="text-muted">No comments yet. Be the first!</p>
      ) : (
        <ul className="list-group mb-3">
          {comments.map((c, index) => (
            <li key={c._id || index} className="list-group-item">
              <strong>{c.user}:</strong> {c.text}
            </li>
          ))}
        </ul>
      )}

      <textarea
        className="form-control"
        placeholder="Write a comment..."
        value={text}
        onChange={(e) => setText(e.target.value)}
      ></textarea>

      <button
        className="btn btn-primary mt-2"
        onClick={addComment}
        disabled={!text.trim()}
      >
        Post Comment
      </button>
    </div>
  );
}