import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import InstallAppModal from './InstallAppModal';

const Inicio = () => {
  const navigate = useNavigate();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleStartClick = () => {
    navigate('/auth');
  };

  const handleDownloadClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        console.log('Usuário aceitou a instalação do PWA');
      }
      setDeferredPrompt(null);
    } else {
      setIsModalOpen(true);
    }
  };

  const triggerInstallFromModal = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        console.log('Usuário aceitou a instalação do PWA pelo modal');
      }
      setDeferredPrompt(null);
      setIsModalOpen(false);
    }
  };

  return (
    <section id="inicio" className="hero-section">
      <h2 className="hero-title">Conectando vidas. Transformando histórias.<br/>Adote com um clique.</h2>
      <div className="hero-buttons">
        <button className="primary-btn" onClick={handleStartClick}>Comece Agora</button>
        <button className="secondary-btn" onClick={handleDownloadClick}>Baixar o App</button>
      </div>

      <InstallAppModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        deferredPrompt={deferredPrompt}
        onTriggerInstall={triggerInstallFromModal}
      />
    </section>
  );
};

export default Inicio;