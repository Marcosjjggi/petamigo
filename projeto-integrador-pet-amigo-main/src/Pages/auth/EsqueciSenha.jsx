import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../supabaseClient';
import { FaEnvelope, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import './auth.css';
import LoginDog from "../../assets/login-dog.png";
import Logo from "@/assets/logo.png";

function EsqueciSenha() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setError('Por favor, informe o seu e-mail.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      // Redireciona de volta para a tela de autenticação do app após clicar no link do e-mail
      const redirectUrl = `${window.location.origin}/auth`;

      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: redirectUrl,
      });

      if (error) {
        console.error("Erro ao enviar e-mail de recuperação:", error);
        setError(error.message || 'Erro ao enviar e-mail de recuperação. Verifique o e-mail informado.');
      } else {
        setSuccess(true);
      }
    } catch (err) {
      console.error("Exceção na recuperação de senha:", err);
      setError('Ocorreu um erro inesperado. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <section className="auth-content">
        <div className="auth-logo">
          <img src={Logo} alt="Pet Amigo Logo" />
          <h1 className="notranslate" translate="no">Pet Amigo</h1>
        </div>

        <div className="auth-form">
          <div className="auth-form-container">
            <h1 className="notranslate" translate="no">Recuperar Senha</h1>
            <p className="form-subtitle">
              {success 
                ? "Confira sua caixa de entrada para redefinir sua senha."
                : "Digite o e-mail cadastrado na sua conta para receber o link de redefinição."}
            </p>

            {success ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem', width: '100%' }}>
                <FaCheckCircle className="success-icon" />
                <p style={{ color: 'var(--green-primary)', fontWeight: '600', fontSize: '1.1rem' }}>
                  E-mail de recuperação enviado com sucesso!
                </p>
                <p style={{ color: 'var(--darkgray-background)', fontSize: '0.95rem' }}>
                  Enviamos as instruções de redefinição de senha para <strong>{email}</strong>.
                </p>
                
                <Link to="/auth" className="primary-button" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', textDecoration: 'none', marginTop: '1rem' }}>
                  <FaArrowLeft />
                  <span>Voltar ao Login</span>
                </Link>
              </div>
            ) : (
              <form className="login-form" onSubmit={handleResetPassword}>
                <div className="input-group">
                  <label htmlFor="reset-email" className="visually-hidden">Endereço de e-mail</label>
                  <FaEnvelope className="input-icon" />
                  <input
                    id="reset-email"
                    name="email"
                    type="email"
                    placeholder="Endereço de e-mail cadastrado"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                {error && <p className="error-message">{error}</p>}

                <button type="submit" className="primary-button" disabled={loading}>
                  {loading ? 'Enviando e-mail...' : 'Enviar e-mail de recuperação'}
                </button>

                <div className="form-divider" />

                <p className="switch-view-text" style={{ marginTop: '1rem' }}>
                  Lembrou da senha? 
                  <Link to="/auth" className="switch-view-button" style={{ textDecoration: 'underline', marginLeft: '6px' }}>
                    Voltar para o Login
                  </Link>
                </p>
              </form>
            )}
          </div>
        </div>
      </section>

      <img src={LoginDog} className="auth-image" alt="Cachorro ilustrativo" />
    </div>
  );
}

export default EsqueciSenha;
