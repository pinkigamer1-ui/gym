import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  if (!user) {
    return <p style={{ textAlign: 'center', marginTop: '50px' }}>Učitavanje...</p>;
  }

  return (
    <div style={{ maxWidth: '600px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Tvoj Profil</h2>
      
      <div style={{ backgroundColor: '#f9f9f9', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
        <p><strong>Email:</strong> {user.email || 'N/A'}</p>
        <p><strong>Uloga:</strong> {user.role || 'N/A'}</p>
        <p><strong>ID:</strong> {user.id || 'N/A'}</p>
      </div>
      
      <button
        onClick={handleLogout}
        style={{
          padding: '10px 20px',
          backgroundColor: '#dc3545',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          width: '100%'
        }}
      >
        Odjavi se
      </button>
    </div>
  );
};

export default Profile;