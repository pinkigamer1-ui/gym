import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { NotificationContext } from '../context/NotificationContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const { showNotification } = useContext(NotificationContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      await login(email, password);
      showNotification('Uspješno si prijavljen/a!', 'success');
      navigate('/profile');
    } catch (err) {
      const errorMsg = 'Greška pri prijavi: ' + err.message;
      setError('❌ ' + err.message);
      showNotification(errorMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError('');
    setSuccess('');
    setResendLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.poruka || 'Greška pri ponovnom slanju emaila.');
      }
      setSuccess(data.poruka);
    } catch (err) {
      const errorMsg = 'Greška pri ponovnom slanju: ' + err.message;
      setError('❌ ' + err.message);
      showNotification(errorMsg, 'error');
    } finally {
      setResendLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px' }}>
      <h2>Prijava</h2>
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {success && <p style={{ color: 'green' }}>{success}</p>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>

        <div style={{ marginBottom: '15px' }}>
          <label>Lozinka:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{ width: '100%', padding: '8px', marginTop: '5px' }}
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: '10px',
            backgroundColor: '#28a745',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer'
          }}
        >
          {loading ? 'Čekaj...' : 'Prijavi se'}
        </button>
      </form>
      {error.includes('potvrdi svoj email') && (
        <div style={{ marginTop: '20px', textAlign: 'center' }}>
          <p>Nezavršena potvrda? Pošalji novi email za potvrdu:</p>
          <button
            onClick={handleResend}
            disabled={resendLoading || !email}
            style={{
              padding: '10px 20px',
              backgroundColor: '#007bff',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            {resendLoading ? 'Šaljem...' : 'Pošalji ponovno'}
          </button>
        </div>
      )}
      <p style={{ marginTop: '15px', textAlign: 'center' }}>
        Nemaš račun? <a href="/register">Registriraj se</a>
      </p>
    </div>
  );
};

export default Login;