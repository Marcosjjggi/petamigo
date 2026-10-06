import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

function ProtectedRoute({ children, allowedUserType }) {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        fontFamily: 'var(--font-regular), sans-serif',
        background: 'var(--white-background)',
        color: 'var(--black-text-details)'
      }}>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid rgba(38, 204, 107, 0.2)',
          borderTopColor: 'var(--green-primary)',
          borderRadius: '50%',
          animation: 'spin 1s infinite linear',
          marginBottom: '16px'
        }}></div>
        <p>Verificando credenciais...</p>
        <style>{`
          @keyframes spin {
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  // Se não estiver logado, redireciona para a página de login
  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  // Se exigir um tipo de usuário específico e o perfil não for desse tipo
  if (allowedUserType && (!profile || profile.user_type !== allowedUserType)) {
    alert("Acesso restrito! Você não tem permissão para acessar esta página.");
    return <Navigate to="/home" replace />;
  }

  return children;
}

export default ProtectedRoute;
