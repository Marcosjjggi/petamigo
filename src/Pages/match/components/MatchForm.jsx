import React, { useState } from 'react';
import { 
  FaHome, 
  FaBuilding, 
  FaHouseUser, 
  FaClock, 
  FaHourglassHalf, 
  FaRunning, 
  FaPaw, 
  FaBan, 
  FaDog, 
  FaCat, 
  FaHeart, 
  FaArrowLeft, 
  FaArrowRight, 
  FaCheckCircle 
} from 'react-icons/fa';

function MatchForm({ onSubmit }) {
  const [currentStep, setCurrentStep] = useState(1);
  const totalSteps = 4;

  const [answers, setAnswers] = useState({
    residenceType: '',
    freeTime: '',
    hasOtherPets: '',
    petPreference: ''
  });

  const handleSelectOption = (key, value) => {
    setAnswers(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(prev => prev + 1);
    } else {
      onSubmit(answers);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const progressPercentage = (currentStep / totalSteps) * 100;

  // Renderiza as perguntas com base no passo
  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="question-container">
            <h2 className="question-text">Qual é o seu tipo de residência?</h2>
            <div className="options-grid">
              <button
                type="button"
                className={`option-card ${answers.residenceType === 'casa_grande' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('residenceType', 'casa_grande')}
              >
                <div className="option-icon" style={{ color: '#10b981' }}><FaHome /></div>
                <div className="option-title">Casa com quintal grande</div>
                <div className="option-description">Espaço amplo e ideal para pets de grande porte correrem.</div>
              </button>

              <button
                type="button"
                className={`option-card ${answers.residenceType === 'casa_pequena' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('residenceType', 'casa_pequena')}
              >
                <div className="option-icon" style={{ color: '#3b82f6' }}><FaHouseUser /></div>
                <div className="option-title">Casa pequena / quintal menor</div>
                <div className="option-description">Espaço moderado, ideal para pets de pequeno a médio porte.</div>
              </button>

              <button
                type="button"
                className={`option-card ${answers.residenceType === 'apartamento' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('residenceType', 'apartamento')}
              >
                <div className="option-icon" style={{ color: '#f59e0b' }}><FaBuilding /></div>
                <div className="option-title">Apartamento</div>
                <div className="option-description">Ambiente interno e compacto, ideal para gatos ou cães pequenos.</div>
              </button>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="question-container">
            <h2 className="question-text">Quanto tempo livre você tem para atividades ou passeios diários?</h2>
            <div className="options-grid">
              <button
                type="button"
                className={`option-card ${answers.freeTime === 'pouco' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('freeTime', 'pouco')}
              >
                <div className="option-icon" style={{ color: '#ef4444' }}><FaHourglassHalf /></div>
                <div className="option-title">Pouco tempo (menos de 1h/dia)</div>
                <div className="option-description">Ideal para pets mais independentes ou idosos.</div>
              </button>

              <button
                type="button"
                className={`option-card ${answers.freeTime === 'medio' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('freeTime', 'medio')}
              >
                <div className="option-icon" style={{ color: '#3b82f6' }}><FaClock /></div>
                <div className="option-title">Médio (1h a 2h por dia)</div>
                <div className="option-description font-semibold">Consigo dar atenção equilibrada e fazer passeios curtos.</div>
              </button>

              <button
                type="button"
                className={`option-card ${answers.freeTime === 'muito' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('freeTime', 'muito')}
              >
                <div className="option-icon" style={{ color: '#10b981' }}><FaRunning /></div>
                <div className="option-title">Muito tempo (mais de 2h/dia)</div>
                <div className="option-description">Posso brincar bastante, passear e dar muita atenção.</div>
              </button>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="question-container">
            <h2 className="question-text">Você já tem outros pets morando com você?</h2>
            <div className="options-grid columns-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
              <button
                type="button"
                className={`option-card ${answers.hasOtherPets === 'sim' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('hasOtherPets', 'sim')}
              >
                <div className="option-icon" style={{ color: '#10b981' }}><FaPaw /></div>
                <div className="option-title">Sim</div>
                <div className="option-description">O novo pet precisará conviver bem com outros animais.</div>
              </button>

              <button
                type="button"
                className={`option-card ${answers.hasOtherPets === 'nao' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('hasOtherPets', 'nao')}
              >
                <div className="option-icon" style={{ color: '#6b7280' }}><FaBan /></div>
                <div className="option-title">Não</div>
                <div className="option-description font-semibold">Serei tutor de primeira viagem ou terei apenas este pet.</div>
              </button>
            </div>
          </div>
        );

      case 4:
        return (
          <div className="question-container">
            <h2 className="question-text">Você tem alguma preferência de espécie?</h2>
            <div className="options-grid columns-3">
              <button
                type="button"
                className={`option-card ${answers.petPreference === 'dog' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('petPreference', 'dog')}
              >
                <div className="option-icon" style={{ color: '#f59e0b' }}><FaDog /></div>
                <div className="option-title">Quero um Cachorro</div>
                <div className="option-description">Leais e ativos.</div>
              </button>

              <button
                type="button"
                className={`option-card ${answers.petPreference === 'cat' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('petPreference', 'cat')}
              >
                <div className="option-icon" style={{ color: '#8b5cf6' }}><FaCat /></div>
                <div className="option-title">Quero um Gato</div>
                <div className="option-description font-semibold">Independentes e carinhosos.</div>
              </button>

              <button
                type="button"
                className={`option-card ${answers.petPreference === 'tanto_faz' ? 'selected' : ''}`}
                onClick={() => handleSelectOption('petPreference', 'tanto_faz')}
              >
                <div className="option-icon" style={{ color: '#ec4899' }}><FaHeart /></div>
                <div className="option-title">Tanto faz</div>
                <div className="option-description font-semibold">Quero apenas um amigo, seja qual for!</div>
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Verifica se a pergunta do passo atual foi respondida para habilitar o botão "Próximo"
  const isCurrentStepAnswered = () => {
    switch (currentStep) {
      case 1: return !!answers.residenceType;
      case 2: return !!answers.freeTime;
      case 3: return !!answers.hasOtherPets;
      case 4: return !!answers.petPreference;
      default: return false;
    }
  };

  return (
    <div className="match-card">
      <div className="match-header">
        <h1 className="match-title">🐾 Encontre seu Match</h1>
        <p className="match-subtitle">
          Responda a 4 perguntas rápidas e nosso algoritmo inteligente encontrará os pets mais compatíveis com a sua rotina!
        </p>
      </div>

      <div className="progress-bar-container">
        <div className="progress-bar-fill" style={{ width: `${progressPercentage}%` }}></div>
      </div>
      
      <div style={{ fontSize: '0.85rem', color: 'var(--darkgray-background)', textAlign: 'right', fontWeight: 'bold', marginBottom: '20px' }}>
        Passo {currentStep} de {totalSteps}
      </div>

      {renderStepContent()}

      <div className="nav-buttons">
        {currentStep > 1 && (
          <button type="button" onClick={handlePrev} className="btn-match btn-prev">
            <FaArrowLeft /> Voltar
          </button>
        )}
        
        <button
          type="button"
          onClick={handleNext}
          disabled={!isCurrentStepAnswered()}
          className={`btn-match ${currentStep === totalSteps ? 'btn-submit' : 'btn-next'}`}
        >
          {currentStep === totalSteps ? (
            <>Calcular Matches <FaCheckCircle /></>
          ) : (
            <>Próximo <FaArrowRight /></>
          )}
        </button>
      </div>
    </div>
  );
}

export default MatchForm;
