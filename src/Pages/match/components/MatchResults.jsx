import React from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaUndo, FaArrowRight, FaHeartBroken, FaBone } from 'react-icons/fa';

function MatchResults({ results, onRestart }) {
  
  // Função para pegar a foto de capa ou retornar um fallback elegante
  const getCoverPhoto = (pet) => {
    const mockPhotos = {
      1: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=500',
      2: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=500',
      3: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&q=80&w=500',
      4: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&q=80&w=500',
      5: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=500'
    };

    const mockedUrl = mockPhotos[pet.id];
    if (mockedUrl) return mockedUrl;

    if (pet.pet_photos && pet.pet_photos.length > 0) {
      const cover = pet.pet_photos.find(photo => photo.is_cover);
      return cover ? cover.url : pet.pet_photos[0].url;
    }
    // Fallback de imagem de pet fofo padrão
    return pet.species === 'cat' 
      ? 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500&auto=format&fit=crop&q=60' 
      : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=500&auto=format&fit=crop&q=60';
  };

  const getScoreClass = (score) => {
    return score >= 75 ? 'score-high' : 'score-medium';
  };

  const formatAge = (months) => {
    if (!months) return 'Idade não informada';
    const years = Math.floor(months / 12);
    const remainingMonths = months % 12;

    if (years === 0) {
      return `${remainingMonths} ${remainingMonths === 1 ? 'mês' : 'meses'}`;
    }
    
    if (remainingMonths === 0) {
      return `${years} ${years === 1 ? 'ano' : 'anos'}`;
    }

    return `${years} ${years === 1 ? 'ano' : 'anos'} e ${remainingMonths} ${remainingMonths === 1 ? 'mês' : 'meses'}`;
  };

  const translateSize = (size) => {
    switch (size) {
      case 'small': return 'Porte Pequeno';
      case 'medium': return 'Porte Médio';
      case 'large': return 'Porte Grande';
      default: return size || 'Porte Indefinido';
    }
  };

  const translateGender = (gender) => {
    switch (gender) {
      case 'male': return 'Macho';
      case 'female': return 'Fêmea';
      default: return gender || 'Sexo Indefinido';
    }
  };

  return (
    <div className="results-container">
      <div className="results-header">
        <h1 className="results-title">✨ Seus Matches Ideais!</h1>
        <p className="results-subtitle">
          Encontramos {results.length} amigo(s) que combinam perfeitamente com seu estilo de vida.
        </p>
      </div>

      <div className="results-grid">
        {results.length > 0 ? (
          results.map(({ pet, score }) => (
            <Link to={`/pet/${pet.id}`} key={pet.id} className="pet-match-card">
              
              {/* Badge de Match */}
              <div className={`match-score-badge ${getScoreClass(score)}`}>
                <FaBone /> {score}% Match
              </div>

              {/* Imagem do Pet */}
              <div className="pet-match-image-wrapper">
                <img 
                  src={getCoverPhoto(pet)} 
                  alt={pet.name} 
                  className="pet-match-image"
                  loading="lazy"
                />
              </div>

              {/* Informações */}
              <div className="pet-match-info">
                <h3 className="pet-match-name">{pet.name}</h3>
                
                <div className="pet-match-tags">
                  <span className="pet-match-tag">{pet.species === 'dog' ? 'Cachorro' : pet.species === 'cat' ? 'Gato' : pet.species}</span>
                  <span className="pet-match-tag">{translateGender(pet.gender)}</span>
                  <span className="pet-match-tag">{translateSize(pet.size)}</span>
                  <span className="pet-match-tag">{formatAge(pet.age)}</span>
                </div>

                <p className="pet-match-description">
                  {pet.description || "Nenhuma descrição disponível para este animalzinho, mas ele certamente tem muito amor para dar!"}
                </p>

                <div className="pet-match-footer">
                  <span className="pet-match-location">
                    <FaMapMarkerAlt style={{ color: 'var(--green-primary)' }} />
                    {pet.location || 'Localização não informada'}
                  </span>
                  
                  <span className="pet-match-cta">
                    Conhecer <FaArrowRight />
                  </span>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="no-matches-card">
            <div className="no-matches-icon"><FaHeartBroken style={{ color: '#ef4444' }} /></div>
            <h3 className="no-matches-title">Nenhum match encontrado</h3>
            <p className="no-matches-text">
              Infelizmente, não encontramos nenhum animalzinho compatível com as suas preferências no momento. Que tal refazer o teste com critérios mais amplos?
            </p>
            <button onClick={onRestart} className="btn-match btn-restart" style={{ margin: '0 auto' }}>
              Refazer Questionário
            </button>
          </div>
        )}
      </div>

      {results.length > 0 && (
        <div className="action-buttons-container">
          <button onClick={onRestart} className="btn-match btn-prev" style={{ margin: '0 auto' }}>
            <FaUndo /> Responder Novamente
          </button>
        </div>
      )}
    </div>
  );
}

export default MatchResults;
