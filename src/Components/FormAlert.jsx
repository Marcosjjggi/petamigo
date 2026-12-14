import React from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';

// Banner de erro em destaque, usado nos formulários para explicar o bloqueio.
function FormAlert({ message }) {
    if (!message) return null;

    return (
        <div
            className="form-alert"
            role="alert"
            aria-live="assertive"
            style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.6rem',
                width: '100%',
                boxSizing: 'border-box',
                padding: '0.85rem 1rem',
                margin: '0 0 1rem 0',
                borderRadius: '12px',
                border: '1px solid #f1a9a9',
                borderLeft: '5px solid #e53e3e',
                backgroundColor: '#fdecec',
                color: '#9b1c1c',
                fontSize: '0.95rem',
                fontWeight: 600,
                lineHeight: 1.4,
                textAlign: 'left'
            }}
        >
            <FaExclamationTriangle style={{ flexShrink: 0, marginTop: '2px' }} />
            <span>{message}</span>
        </div>
    );
}

export default FormAlert;
