import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Shop.css';

const Shop = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buying, setBuying] = useState(null);
  const { user, token } = useContext(AuthContext);
  const navigate = useNavigate();

  // Učitaj sve programe
  useEffect(() => {
    const fetchPrograms = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/programs/all');
        const data = await response.json();
        setPrograms(data);
        setLoading(false);
      } catch (err) {
        setError('Greška pri učitavanju programa');
        setLoading(false);
      }
    };

    fetchPrograms();
  }, []);

  // Kupi program
  const handleBuyProgram = async (programId) => {
    if (!token) {
      navigate('/login');
      return;
    }

    setBuying(programId);
    try {
      const response = await fetch(`http://localhost:5000/api/programs/buy/${programId}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Program kupljen! Sada ga možeš vidjeti u "Moji Programi"');
        // Osvježi programe
        window.location.reload();
      } else {
        alert('❌ ' + data.greška);
      }
    } catch (err) {
      alert('Greška pri kupnji programa');
    } finally {
      setBuying(null);
    }
  };

  if (loading) return <p style={{ textAlign: 'center', marginTop: '50px' }}>Učitavanje programa...</p>;
  if (error) return <p style={{ textAlign: 'center', color: 'red' }}>{error}</p>;

  return (
    <div className="shop-container">
      <h1>💪 Shop - Svi Programi</h1>
      <p className="shop-subtitle">Odaberi program i počni s treningom!</p>

      <div className="programs-grid">
        {programs.map(program => (
          <div key={program._id} className="program-card">
            <div className="card-header">
              <h2>{program.title}</h2>
              <span className="price">${program.price}</span>
            </div>

            <p className="description">{program.description}</p>

            <div className="program-info">
              <p>📅 <strong>Trajanje:</strong> {program.duration} dana (6 mjeseci)</p>
              <p>🎥 <strong>Videa:</strong> {program.workoutDays.length} dana treninga</p>
              <p>👤 <strong>Kreator:</strong> {program.createdBy.email}</p>
            </div>

            <div className="workout-preview">
              <h4>📋 Pregled treninga:</h4>
              <ul>
                {program.workoutDays.slice(0, 3).map((day, index) => (
                  <li key={index}>
                    <strong>Dan {day.day}:</strong> {day.title} ({day.videos.length} videa)
                  </li>
                ))}
                {program.workoutDays.length > 3 && (
                  <li>... i još {program.workoutDays.length - 3} dana</li>
                )}
              </ul>
            </div>

            <button
              className="buy-btn"
              onClick={() => handleBuyProgram(program._id)}
              disabled={buying === program._id}
            >
              {buying === program._id ? '⏳ Kupujem...' : '🛒 Kupi Sada'}
            </button>
          </div>
        ))}
      </div>

      {programs.length === 0 && (
        <p style={{ textAlign: 'center', marginTop: '50px' }}>Nema dostupnih programa</p>
      )}
    </div>
  );
};

export default Shop;