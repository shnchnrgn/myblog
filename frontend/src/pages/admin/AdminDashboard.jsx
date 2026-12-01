import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";

const API_BASE = "http://localhost:5000/api/";


function getToken() {
  return sessionStorage.getItem("token");
}


function formatCellValue(value, truncate) {
  if (value === null || value === undefined) {
    return "";
  }

  const stringValue =
    typeof value === "object" ? JSON.stringify(value) : String(value);

  if (typeof truncate === "number" && stringValue.length > truncate) {
    return `${stringValue.substring(0, truncate)}...`;
  }

  return stringValue;
}

const fetchData = async (endpoint) => {
  const token = getToken();
  if (!token) return [];

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (response.ok) {
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    }

    const errorData = await response.json().catch(() => ({}));
    console.error(
      `Failed to fetch ${endpoint}:`,
      errorData.message || response.statusText
    );
    return [];
  } catch (err) {
    console.error(`Network error fetching ${endpoint}:`, err);
    return [];
  }
};

const renderTable = (data, title, columns) => {
  const rows = Array.isArray(data) ? data : [];

  return (
    <div className="mb-5">
      <h2>
        {title} ({rows.length}) (INSECURE TEST MODE)
      </h2>
      <div className="table-responsive">
        <table className="table table-striped table-bordered table-sm">
          <thead className="table-dark">
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((item, rowIndex) => (
              <tr key={item._id || rowIndex}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {formatCellValue(item[col.key], col.truncate)}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="text-center">
                  No data available.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [posts, setPosts] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchAllData = async () => {
      setLoading(true);
      const [usersData, postsData, commentsData] = await Promise.all([
        fetchData("users"),
        fetchData("blog"),
        fetchData("comments"),
      ]);

      if (isMounted) {
        setUsers(usersData);
        setPosts(postsData);
        setComments(commentsData);
        setLoading(false);
      }
    };

    fetchAllData();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return <div className="container mt-5">Loading Dashboard Data...</div>;
  }

  const userColumns = [
    { key: "_id", label: "ID", truncate: 8 },
    { key: "username", label: "Username" },
    { key: "email", label: "Email" },
    { key: "password", label: "Password (PLAINTEXT)" },
    { key: "role", label: "Role" },
  ];

  const postColumns = [
    { key: "_id", label: "ID", truncate: 8 },
    { key: "title", label: "Title", truncate: 50 },
    { key: "author", label: "Author" },
    { key: "content", label: "Content (SQLi Field)", truncate: 40 },
    { key: "createdAt", label: "Created", truncate: 10 },
  ];

  const commentColumns = [
    { key: "_id", label: "ID", truncate: 8 },
    { key: "postId", label: "Post ID", truncate: 8 },
    { key: "user", label: "Commenter" },
    { key: "text", label: "Comment Text (XSS Field)", truncate: 50 },
  ];

  return (
    <div className="container mt-5">
      <h1>Admin Dashboard Overview</h1>
      <p className="text-danger fw-bold">
        Warning: This dashboard displays sensitive and insecure data (e.g.,
        plaintext passwords, XSS/SQLi fields) and should only be used for
        penetration testing.
      </p>

      <div className="mb-4">
        <Link to="/admin/posts" className="btn btn-primary me-2">
          Manage Posts
        </Link>
        <Link to="/admin/create" className="btn btn-success">
          Create Post
        </Link>
      </div>

      <hr />

      {renderTable(users, "All Users", userColumns)}
      {renderTable(posts, "All Blog Posts", postColumns)}
      {renderTable(comments, "All Comments", commentColumns)}
    </div>
  );
}
