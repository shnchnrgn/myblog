import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

const API_URL = "[localhost](http://localhost:5000)";

function getToken() {
  return sessionStorage.getItem("token");
}

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_URL}/api/users`, {
      headers: { Authorization: `Bearer ${getToken()}` },
    })
      .then((res) => {
        if (!res.ok) throw new Error("Not authorized");
        return res.json();
      })
      .then((data) => setUsers(Array.isArray(data) ? data : []))
      .catch(() => setError("Could not load users. Admin token required."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container mt-4">
      <h2 className="mb-3">Admin Dashboard</h2>

      <div className="mb-4">
        <Link to="/admin/posts" className="btn btn-primary me-2">Manage Posts</Link>
        <Link to="/admin/create" className="btn btn-success">Create Post</Link>
      </div>

      <hr />

      <h4>Registered Users</h4>

      {loading && <p>Loading users...</p>}
      {error && <div className="alert alert-warning">{error}</div>}

      {!loading && !error && (
        <table className="table table-striped table-bordered">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td>{u.username}</td>
                <td>{u.email}</td>
                <td>
                  <span className={u.role === "admin" ? "badge bg-danger" : "badge bg-secondary"}>
                    {u.role}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
