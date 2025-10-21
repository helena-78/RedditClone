'use client';

import React from 'react';

interface SuccessPopupProps {
  message: string;
  onClose?: () => void;
}

const SuccessPopup: React.FC<SuccessPopupProps> = ({ message, onClose }) => {
  return (
    <div
      style={{
        marginBottom: '20px',
        padding: '10px',
        backgroundColor: '#d4edda',
        color: '#155724',
        borderRadius: '5px',
        position: 'relative',
      }}
    >
      {message}
      {onClose && (
        <button
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '5px',
            right: '10px',
            border: 'none',
            background: 'transparent',
            color: '#155724',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          ×
        </button>
      )}
    </div>
  );
};

export default SuccessPopup;
