import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import AppNavbar from './components/AppNavbar.jsx';
import HomePage from './components/HomePage.jsx';
import About from './components/About.jsx';
import Services from './components/Services.jsx';
import Contact from './components/Contact.jsx';
import Login from './components/Login.jsx';
import Register from './components/Register.jsx';
import Dashboard from './components/Dashboard.jsx';
import Footer from './components/Footer.jsx';
import SinglePostView from './components/SinglePostView.jsx';
import AdminPost from './components/AdminPost.jsx';

function getSessionUser() {
  const user = sessionStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

function PrivateRoute({ children }) {
  const user = getSessionUser();
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(getSessionUser());

  function handleLogin(userData) {
    sessionStorage.setItem("user", JSON.stringify(userData));
    setCurrentUser(userData);
  }

  return (
    <div className="d-flex flex-column min-vh-100">
      <AppNavbar currentUser={currentUser} setCurrentUser={setCurrentUser} />

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<About />} />
        <Route path="/services" element={<Services />} />
        <Route path="/contact" element={<Contact />} />

        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />

        <Route path="/home" element={<PrivateRoute><HomePage /></PrivateRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/admin/post" element={<PrivateRoute><AdminPost /></PrivateRoute>} />

        <Route path="/posts/:id" element={<SinglePostView />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Footer />
    </div>
  );
}