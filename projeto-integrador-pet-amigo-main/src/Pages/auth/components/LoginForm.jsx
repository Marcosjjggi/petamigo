import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../../../supabaseClient';
import { FaEnvelope, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';

function LoginForm({ onSwitchToRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false); // Estado para o olho da senha
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { error } = await supabase.auth.signInWithPassword({
      email: email,
      password: password,
    });

    if (error) {
      setError(error.message);
    } else {
      navigate('/home');
    }
    setLoading(false);
  };

  return (
    <form className="login-form" onSubmit={handleLogin}>
      {/* Campo de Email */}
      <div className="input-group">
        <label htmlFor="login-email" className="visually-hidden">Endereço de e-mail</label>
        <FaEnvelope className="input-icon" />
        <input
          id="login-email"
          name="email"
          type="email"
          placeholder="Endereço de e-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>

      {/* Campo de Senha com o Botão de Olho */}
      <div className="input-group" style={{ position: 'relative' }}>
        <label htmlFor="login-password" className="visually-hidden">Senha</label>
        <FaLock className="input-icon" />
        <input
          id="login-password"
          name="password"
          type={mostrarSenha ? "text" : "password"}
          placeholder="Senha"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button
          type="button"
          onClick={() => setMostrarSenha(!mostrarSenha)}
          style={{
            position: 'absolute',
            right: '15px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontSize: '1.2rem',
            color: '#666'
          }}
        >
          {mostrarSenha ? <FaEyeSlash /> : <FaEye />}
        </button>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="form-options">
        <Link to="/esqueci-senha" className="forgot-password-link">Esqueci minha senha</Link>
      </div>

      <button type="submit" className="primary-button" disabled={loading}>
        {loading ? 'Entrando...' : 'Entrar'}
      </button>

      <div className="form-divider" />
      
      <p className="switch-view-text">
        Não tem uma conta? 
        <button type="button" onClick={onSwitchToRegister} className="switch-view-button">
          Cadastre-se
        </button>
      </p>
    </form>
  );
}

export default LoginForm;