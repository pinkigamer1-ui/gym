import React, { useEffect, useState, useContext } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const executePayment = async () => {
      try {
        const paymentId = searchParams.get('paymentId');
        const payerId = searchParams.get('PayerID');
        const programId = localStorage.getItem('programId');

        if (!paymentId || !payerId || !programId) {
          throw new Error('Nedostaju PayPal parametri');
        }

        // Potvrdi plaćanje na backendu
        const response = await fetch('http://localhost:5000/api/payments/execute-payment', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            paymentId,
            payerId,
            programId
          })
        });

        const data = await response.json();

        if (response.ok) {
          setMessage('✅ ' + data.poruka);
          localStorage.removeItem('paymentId');
          localStorage.removeItem('programId');
          
          setTimeout(() => {
            navigate('/my-programs');
          }, 2000);
        } else {
          throw new Error(data.greška || 'Greška pri potvrdi plaćanja');
        }
      } catch (err) {
        setMessage('❌ Greška: ' + err.message);
      } finally {
        setLoading(false);
      }
    };

    executePayment();
  }, [searchParams, token, navigate]);

  return (
    <div style={{ textAlign: 'center', marginTop: '100px', padding: '20px' }}>
      <h1>💳 Potvrda Plaćanja</h1>
      {loading ? (
        <p>Potvrđujem plaćanje...</p>
      ) : (
        <p style={{ fontSize: '18px', marginTop: '20px' }}>{message}</p>
      )}
    </div>
  );
};

export default PaymentSuccess;