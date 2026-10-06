import React, { useState } from 'react';
import { FaAndroid, FaApple, FaDesktop, FaDownload, FaTimes, FaShareSquare, FaExclamationTriangle, FaCopy, FaCheck } from 'react-icons/fa';
import { MdOutlineInstallMobile } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';

// Detecta se o usuário está em um in-app browser (Instagram, WhatsApp, Facebook, etc.)
const detectInAppBrowser = () => {
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|Instagram|Twitter|Line|wechat|MicroMessenger|LinkedInApp|Snapchat|Pinterest|TikTok/i.test(ua);
};

// Detecta o sistema operacional para selecionar a aba padrão
const detectOS = () => {
  const ua = navigator.userAgent || '';
  if (/android/i.test(ua)) return 'android';
  if (/iphone|ipad|ipod/i.test(ua)) return 'ios';
  return 'desktop';
};

function InstallAppModal({ isOpen, onClose, deferredPrompt, onTriggerInstall }) {
  const [activeTab, setActiveTab] = useState(detectOS());
  const [copied, setCopied] = useState(false);
  const navigate = useNavigate();
  const isInApp = detectInAppBrowser();
  const appUrl = window.location.origin;

  if (!isOpen) return null;

  const handleNativeInstall = async () => {
    if (deferredPrompt) {
      onTriggerInstall();
    } else {
      alert("A instalação direta rápida não está disponível no seu navegador atual. Siga o passo a passo abaixo para adicionar o Pet Amigo à sua tela inicial!");
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback para navegadores sem clipboard API
      const el = document.createElement('textarea');
      el.value = appUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleOpenApp = () => {
    onClose();
    navigate('/auth');
  };

  return (
    <div 
      className="install-modal-overlay" 
      onClick={onClose}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        zIndex: 2000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px'
      }}
    >
      <div 
        className="install-modal-content" 
        onClick={(e) => e.stopPropagation()}
        style={{
          backgroundColor: '#ffffff',
          borderRadius: '24px',
          maxWidth: '520px',
          width: '100%',
          padding: '32px 28px',
          boxShadow: '0 20px 50px rgba(0, 0, 0, 0.2)',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
      >
        {/* Botão Fechar */}
        <button 
          onClick={onClose}
          style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            background: '#f0f2f5',
            border: 'none',
            borderRadius: '50%',
            width: '36px',
            height: '36px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            color: '#555',
            fontSize: '1.1rem',
            transition: 'all 0.2s'
          }}
        >
          <FaTimes />
        </button>

        {/* Cabeçalho */}
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{
            width: '64px',
            height: '64px',
            borderRadius: '20px',
            backgroundColor: 'rgba(38, 204, 107, 0.12)',
            color: '#26CC6B',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            margin: '0 auto 16px'
          }}>
            <MdOutlineInstallMobile />
          </div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: '700', color: '#222', marginBottom: '8px' }}>
            Instalar o Pet Amigo 📱
          </h2>
          <p style={{ color: '#666', fontSize: '0.98rem', lineHeight: '1.5' }}>
            Instale o app direto no seu celular ou computador sem ocupar a memória do dispositivo!
          </p>
        </div>

        {/* Banner de aviso para in-app browsers (Instagram, WhatsApp, etc.) */}
        {isInApp && (
          <div style={{
            backgroundColor: '#fff8e1',
            border: '1px solid #ffc107',
            borderRadius: '14px',
            padding: '16px 20px',
            marginBottom: '20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '12px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <FaExclamationTriangle style={{ color: '#f59e0b', fontSize: '1.3rem', flexShrink: 0 }} />
              <p style={{ color: '#92400e', fontWeight: '700', fontSize: '0.95rem', margin: 0 }}>
                Navegador incompatível detectado
              </p>
            </div>
            <p style={{ color: '#78350f', fontSize: '0.9rem', margin: 0, lineHeight: '1.5' }}>
              Para instalar o Pet Amigo, abra este link no <strong>Google Chrome</strong> ou <strong>Safari</strong>. Navegadores de apps como Instagram e WhatsApp não suportam instalação de PWA.
            </p>
            <button
              onClick={handleCopyLink}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                padding: '10px 16px',
                backgroundColor: copied ? '#22c55e' : '#f59e0b',
                color: '#fff',
                border: 'none',
                borderRadius: '10px',
                fontWeight: '700',
                fontSize: '0.9rem',
                cursor: 'pointer',
                transition: 'background-color 0.3s'
              }}
            >
              {copied ? <FaCheck /> : <FaCopy />}
              {copied ? 'Link copiado!' : 'Copiar link do app'}
            </button>
          </div>
        )}

        {/* Botão de Instalação Nativa PWA (Se disponível e não em in-app browser) */}
        {deferredPrompt && !isInApp && (
          <div style={{ marginBottom: '24px' }}>
            <button 
              onClick={handleNativeInstall}
              style={{
                width: '100%',
                padding: '16px',
                backgroundColor: '#26CC6B',
                color: '#ffffff',
                border: 'none',
                borderRadius: '16px',
                fontWeight: '700',
                fontSize: '1.05rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(38, 204, 107, 0.35)',
                transition: 'transform 0.2s, background-color 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1b8e4b'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#26CC6B'}
            >
              <FaDownload />
              <span>Instalar Aplicativo Agora</span>
            </button>
          </div>
        )}

        {/* Abas por Sistema Operacional */}
        <div style={{
          display: 'flex',
          backgroundColor: '#f5f7fa',
          borderRadius: '14px',
          padding: '4px',
          marginBottom: '20px'
        }}>
          <button
            onClick={() => setActiveTab('android')}
            style={{
              flex: 1,
              padding: '10px 8px',
              border: 'none',
              borderRadius: '10px',
              backgroundColor: activeTab === 'android' ? '#ffffff' : 'transparent',
              boxShadow: activeTab === 'android' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
              fontWeight: activeTab === 'android' ? '700' : '500',
              color: activeTab === 'android' ? '#26CC6B' : '#666',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            <FaAndroid />
            <span>Android</span>
          </button>

          <button
            onClick={() => setActiveTab('ios')}
            style={{
              flex: 1,
              padding: '10px 8px',
              border: 'none',
              borderRadius: '10px',
              backgroundColor: activeTab === 'ios' ? '#ffffff' : 'transparent',
              boxShadow: activeTab === 'ios' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
              fontWeight: activeTab === 'ios' ? '700' : '500',
              color: activeTab === 'ios' ? '#26CC6B' : '#666',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            <FaApple />
            <span>iPhone / iOS</span>
          </button>

          <button
            onClick={() => setActiveTab('desktop')}
            style={{
              flex: 1,
              padding: '10px 8px',
              border: 'none',
              borderRadius: '10px',
              backgroundColor: activeTab === 'desktop' ? '#ffffff' : 'transparent',
              boxShadow: activeTab === 'desktop' ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
              fontWeight: activeTab === 'desktop' ? '700' : '500',
              color: activeTab === 'desktop' ? '#26CC6B' : '#666',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px',
              cursor: 'pointer',
              fontSize: '0.9rem'
            }}
          >
            <FaDesktop />
            <span>Computador</span>
          </button>
        </div>

        {/* Instruções do Tab Ativo */}
        <div style={{ backgroundColor: '#fafafa', borderRadius: '16px', padding: '20px', border: '1px solid #eaeaea', marginBottom: '24px' }}>
          {activeTab === 'android' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ backgroundColor: '#26CC6B', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem', flexShrink: 0, marginTop: '2px' }}>1</span>
                <p style={{ color: '#444', fontSize: '0.95rem', margin: 0 }}>
                  Abra o menu do Chrome tocando nos <strong>três pontinhos (⋮)</strong> no canto superior direito.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ backgroundColor: '#26CC6B', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem', flexShrink: 0, marginTop: '2px' }}>2</span>
                <p style={{ color: '#444', fontSize: '0.95rem', margin: 0 }}>
                  Selecione a opção <strong>"Instalar aplicativo"</strong> ou <strong>"Adicionar à Tela inicial"</strong>.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ backgroundColor: '#26CC6B', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem', flexShrink: 0, marginTop: '2px' }}>3</span>
                <p style={{ color: '#444', fontSize: '0.95rem', margin: 0 }}>
                  Confirme toque em <strong>"Instalar"</strong> para salvar o ícone na sua tela inicial.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'ios' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ backgroundColor: '#26CC6B', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem', flexShrink: 0, marginTop: '2px' }}>1</span>
                <p style={{ color: '#444', fontSize: '0.95rem', margin: 0 }}>
                  No navegador Safari, toque no ícone de <strong>Compartilhar <FaShareSquare style={{ color: '#007aff' }} /></strong> na barra inferior.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ backgroundColor: '#26CC6B', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem', flexShrink: 0, marginTop: '2px' }}>2</span>
                <p style={{ color: '#444', fontSize: '0.95rem', margin: 0 }}>
                  Role as opções para baixo e selecione <strong>"Adicionar à Tela de Início"</strong>.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ backgroundColor: '#26CC6B', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem', flexShrink: 0, marginTop: '2px' }}>3</span>
                <p style={{ color: '#444', fontSize: '0.95rem', margin: 0 }}>
                  Toque em <strong>"Adicionar"</strong> no canto superior direito para finalizar.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'desktop' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ backgroundColor: '#26CC6B', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem', flexShrink: 0, marginTop: '2px' }}>1</span>
                <p style={{ color: '#444', fontSize: '0.95rem', margin: 0 }}>
                  No Chrome ou Edge, observe o ícone de <strong>Instalar (+)</strong> ao lado direito da barra de endereço.
                </p>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <span style={{ backgroundColor: '#26CC6B', color: '#fff', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '0.85rem', flexShrink: 0, marginTop: '2px' }}>2</span>
                <p style={{ color: '#444', fontSize: '0.95rem', margin: 0 }}>
                  Clique em <strong>"Instalar Pet Amigo"</strong> para abrir a aplicação em uma janela dedicada.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Rodapé do Modal */}
        <div style={{ display: 'flex', gap: '12px' }}>
          <button 
            onClick={handleOpenApp}
            style={{
              flex: 1,
              padding: '14px',
              backgroundColor: '#f0f2f5',
              color: '#333',
              border: 'none',
              borderRadius: '14px',
              fontWeight: '600',
              fontSize: '0.95rem',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
          >
            Acessar Versão Web
          </button>
          
          <button 
            onClick={onClose}
            style={{
              flex: 1,
              padding: '14px',
              backgroundColor: '#26CC6B',
              color: '#fff',
              border: 'none',
              borderRadius: '14px',
              fontWeight: '600',
              fontSize: '0.95rem',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
          >
            Entendi
          </button>
        </div>

      </div>
    </div>
  );
}

export default InstallAppModal;
