import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext, AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import Login from './components/Login';
import Register from './components/Register';
import Profile from './components/Profile';
import Verify from './components/Verify';
import './App.css';
import Shop from './components/Shop';

function AppContent() {
  const { token, loading } = useContext(AuthContext);

  if (loading) {
    return <p style={{ textAlign: 'center', marginTop: '50px' }}>Učitavanje...</p>;
  }

  return (
    <Router>
      <div className="App">
        <nav style={{ padding: '20px', backgroundColor: '#f0f0f0', marginBottom: '20px' }}>
          <h1>💪 GYM APP</h1>
        </nav>

        <Routes>
          <Route path="/verify/:token" element={<Verify />} />
          {/* Ako je ulogiran - preusmjeri na /profile */}
          {token ? (
            <>
              <Route path="/profile" element={<Profile />} />
              <Route path="/" element={<Navigate to="/profile" />} />
              <Route path="/login" element={<Navigate to="/profile" />} />
              <Route path="/register" element={<Navigate to="/profile" />} />
              <Route path="/shop" element={<Shop />} />
            </>
          ) : (
            <>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/" element={<Navigate to="/login" />} />
              <Route path="/profile" element={<Navigate to="/login" />} />
              <Route path="/shop" element={<Shop />} />
            </>
          )}
        </Routes>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <NotificationProvider>
        <AppContent />
      </NotificationProvider>
    </AuthProvider>
  );
}

export default App;