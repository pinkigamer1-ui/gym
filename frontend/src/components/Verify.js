import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const Verify = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('Potvrđujem email...');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const verifyEmail = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/auth/verify/${token}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.poruka || 'Nije moguće potvrditi email');
        }

        setStatus(data.poruka);
        setTimeout(() => {
          navigate('/login');
        }, 4000);
      } catch (err) {
        setError(err.message);
      }
    };

    verifyEmail();
  }, [token, navigate]);

  return (
    <div style={{ maxWidth: '500px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Potvrda e-maila</h2>
      {error ? (
        <p style={{ color: 'red' }}>{error}</p>
      ) : (
        <p>{status}</p>
      )}
      <p style={{ marginTop: '20px' }}>
        Ako nisi preusmjeren/a za nekoliko sekundi, <a href="/login">prijavi se ručno</a>.
      </p>
    </div>
  );
};

export default Verify;
