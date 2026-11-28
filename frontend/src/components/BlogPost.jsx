import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

export default function BlogPost() {
  const { id } = useParams();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [text, setText] = useState("");

  useEffect(() => {
    fetch(`http://localhost:5000/api/blog/${id}`)
      .then(res => res.json())
      .then(data => setPost(data));

    fetch(`http://localhost:5000/api/comments/${id}`)
      .then(res => res.json())
      .then(data => setComments(data));
  }, [id]);

  function addComment() {
    fetch("http://localhost:5000/api/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        postId: id,
        user: "testUser",
        text: text
      })
    })
      .then(res => res.json())
      .then(() => {
        fetch(`http://localhost:5000/api/comments/${id}`)
          .then(res => res.json())
          .then(data => setComments(data));
        setText("");
      })
      .catch(err => console.error("Error posting comment:", err));
  }

  if (!post) return <p>Loading...</p>;

  return (
    <div className="container mt-4">
      <h2>{post.title}</h2>
      <p>{post.content}</p>

      <hr />
      <h4>Comments</h4>
      <ul className="list-group mb-3">
        {comments.map((c, index) => (
          <li key={c._id || index} className="list-group-item">
            <strong>{c.user}:</strong> {c.text}
          </li>
        ))}
      </ul>

      <textarea className="form-control" placeholder="Write a comment..."
        value={text} onChange={(e) => setText(e.target.value)}></textarea>

      <button className="btn btn-primary mt-2" onClick={addComment} disabled={!text.trim()}>
        Post Comment
      </button>
    </div>
  );
}
