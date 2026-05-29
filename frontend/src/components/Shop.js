import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Shop.css';

const Shop = () => {
  const [programs, setPrograms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [buying, setBuying] = useState(null);
  const [paymentProcessing, setPaymentProcessing] = useState(false);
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

  // 💳 Kreiraj PayPal plaćanje
  const handlePayPalPayment = async (programId) => {
    if (!token) {
      navigate('/login');
      return;
    }

    setBuying(programId);
    setPaymentProcessing(true);

    try {
      // Korak 1: Kreiraj plaćanje na backendu
      const createResponse = await fetch('http://localhost:5000/api/payments/create-payment', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ programId })
      });

      const createData = await createResponse.json();

      if (!createResponse.ok) {
        throw new Error(createData.greška || 'Greška pri kreiranju plaćanja');
      }

      // Korak 2: Preusmjeri korisnika na PayPal
      if (createData.redirectUrl) {
        // Spremi paymentId i programId u localStorage
        localStorage.setItem('paymentId', createData.paymentId);
        localStorage.setItem('programId', programId);
        
        // Preusmjeri na PayPal
        window.location.href = createData.redirectUrl;
      } else {
        alert('❌ Greška: Nema PayPal redirect URL-a');
      }
    } catch (err) {
      alert('❌ Greška pri kreiranju plaćanja: ' + err.message);
      setBuying(null);
      setPaymentProcessing(false);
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
              onClick={() => handlePayPalPayment(program._id)}
              disabled={buying === program._id || paymentProcessing}
            >
              {buying === program._id ? '⏳ Učitavanje PayPala...' : '💳 Kupi sa PayPal'}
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