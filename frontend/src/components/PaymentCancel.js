import React from 'react';
import { useNavigate } from 'react-router-dom';

const PaymentCancel = () => {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: 'center', marginTop: '100px', padding: '20px' }}>
      <h1>❌ Plaćanje Otkazano</h1>
      <p>Otkazao/la si plaćanje. Možeš pokušati ponovno.</p>
      <button
        onClick={() => navigate('/shop')}
        style={{
          padding: '10px 20px',
          backgroundColor: '#28a745',
          color: 'white',
          border: 'none',
          borderRadius: '4px',
          cursor: 'pointer',
          marginTop: '20px'
        }}
      >
        Natrag na Shop
      </button>
    </div>
  );
};

export default PaymentCancel;