import React, { useState } from 'react';
import { supabase } from '@/supabaseClient';
import MatchForm from './components/MatchForm';
import MatchResults from './components/MatchResults';
import './match.css';

function MatchPage() {
  const [viewState, setViewState] = useState('form'); // 'form' | 'loading' | 'results'
  const [matchResults, setMatchResults] = useState([]);
  const [error, setError] = useState('');

  const handleFormSubmit = async (answers) => {
    setViewState('loading');
    setError('');

    try {
      // 1. Busca todos os animais para adoção ativos no Supabase
      const { data: animalsList, error: fetchError } = await supabase
        .from('animals')
        .select(`
          *,
          pet_photos (*)
        `);

      if (fetchError) throw fetchError;

      if (!animalsList || animalsList.length === 0) {
        setMatchResults([]);
        setViewState('results');
        return;
      }

      // 2. Executa o algoritmo de matchmaking
      const scoredPets = animalsList.map(pet => {
        let score = 0;

        // 2.1 Preferência de Espécie (Peso: 40 pontos)
        const petPreference = answers.petPreference;
        if (petPreference === 'tanto_faz' || pet.species === petPreference) {
          score += 40;
        }

        // 2.2 Espaço da Residência vs Porte do Animal (Peso: 30 pontos)
        const size = pet.size;
        const species = pet.species;
        if (answers.residenceType === 'casa_grande') {
          if (size === 'large') score += 30;
          else if (size === 'medium') score += 25;
          else if (size === 'small') score += 20;
        } else if (answers.residenceType === 'casa_pequena') {
          if (size === 'medium' || size === 'small') score += 30;
          else if (size === 'large') score += 15;
        } else if (answers.residenceType === 'apartamento') {
          if (size === 'small' || species === 'cat') score += 30;
          else if (size === 'medium') score += 15;
          else if (size === 'large') score += 5;
        }

        // 2.3 Tempo Livre vs Necessidade de Exercício/Atenção (Peso: 20 pontos)
        // Definimos a necessidade de energia/passeios baseados em espécie, porte e idade
        const isHighEnergy = (species === 'dog' && (pet.age < 24 || size === 'large'));
        const isLowEnergy = (species === 'cat' || pet.age > 84); // Gatos ou animais idosos (>7 anos)

        if (answers.freeTime === 'muito') {
          score += 20;
        } else if (answers.freeTime === 'medio') {
          if (isLowEnergy || !isHighEnergy) score += 20;
          else score += 12; // Cão de alta energia com tempo médio ganha pontos parciais
        } else if (answers.freeTime === 'pouco') {
          if (isLowEnergy) score += 20;
          else if (!isHighEnergy) score += 10;
          else score += 5; // Cão de alta energia com pouco tempo livre ganha pontuação mínima
        }

        // 2.4 Presença de Outros Pets vs Sociabilidade (Peso: 10 pontos)
        const description = (pet.description || '').toLowerCase();
        const sociabilityKeywords = [
          'dócil', 'docil', 'amigável', 'amigavel', 'sociável', 'sociavel', 
          'gosta de outros', 'carinhoso', 'brincalhão', 'brincalhao', 
          'bonzinho', 'tranquilo', 'manso'
        ];
        const isSociable = sociabilityKeywords.some(keyword => description.includes(keyword));

        if (answers.hasOtherPets === 'sim') {
          if (isSociable) score += 10;
          else score += 5;
        } else {
          score += 10; // Se não tem outros pets, é 100% compatível nesse critério
        }

        return { pet, score };
      });

      // 3. Filtra matches com pelo menos 50% de compatibilidade e ordena por pontuação
      const sortedResults = scoredPets
        .filter(item => item.score >= 50)
        .sort((a, b) => b.score - a.score);

      // Simula uma pequena latência (800ms) para dar feedback visual de processamento ao usuário (WOW effect)
      setTimeout(() => {
        setMatchResults(sortedResults);
        setViewState('results');
      }, 800);

    } catch (err) {
      console.error("Erro ao rodar matchmaking:", err);
      setError("Houve um erro ao buscar os pets no banco. Por favor, tente novamente.");
      setViewState('form');
    }
  };

  const handleRestart = () => {
    setMatchResults([]);
    setViewState('form');
  };

  return (
    <div className="match-page-container">
      {viewState === 'form' && (
        <MatchForm onSubmit={handleFormSubmit} />
      )}

      {viewState === 'loading' && (
        <div className="match-loading-container">
          <div className="match-spinner"></div>
          <h2 style={{ fontFamily: 'var(--font-main), sans-serif', color: 'var(--green-primary)' }}>
            Calculando a afinidade ideal...
          </h2>
          <p style={{ color: 'var(--darkgray-background)' }}>
            Analisando temperamentos, portes e preferências de adoção... 🐾
          </p>
        </div>
      )}

      {viewState === 'results' && (
        <MatchResults results={matchResults} onRestart={handleRestart} />
      )}

      {error && (
        <div style={{ color: '#ef4444', textAlign: 'center', marginTop: '20px', fontWeight: 'bold' }}>
          {error}
        </div>
      )}
    </div>
  );
}

export default MatchPage;
