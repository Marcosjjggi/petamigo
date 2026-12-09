import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../../supabaseClient'; 
import AnimalCard from '../home/components/animalcard';

function FiltroAnimal() {
  const [searchParams] = useSearchParams();
  const categoria = searchParams.get('categoria');
  const [animais, setAnimais] = useState([]);
  const [busca, setBusca] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchAnimais() {
      setLoading(true);
      
      // Busca todos os animais e suas fotos do Supabase (com permissão pública/autenticada)
      const { data, error } = await supabase
        .from('animals')
        .select(`
          *,
          pet_photos (*)
        `);

      if (error) {
        console.error("Erro ao buscar animais para filtragem:", error);
        setAnimais([]);
      } else {
        let list = data || [];
        if (categoria) {
          const catLower = categoria.toLowerCase();
          list = list.filter(animal => {
            if (!animal.species && !animal.especie) return true;
            const sp = (animal.species || animal.especie || '').toLowerCase();
            if (catLower === 'dog' || catLower === 'cães' || catLower === 'caes') {
              return sp === 'dog' || sp === 'cão' || sp === 'cao' || sp === 'cães' || sp === 'caes' || sp === 'cachorro' || sp === 'cachorros';
            }
            if (catLower === 'cat' || catLower === 'gatos') {
              return sp === 'cat' || sp === 'gato' || sp === 'gatos';
            }
            if (catLower === 'aves' || catLower === 'birds') {
              return sp === 'bird' || sp === 'birds' || sp === 'aves' || sp === 'pássaro' || sp === 'passaro' || sp === 'pássaros' || sp === 'passaros';
            }
            if (catLower === 'fish' || catLower === 'peixes') {
              return sp === 'fish' || sp === 'peixe' || sp === 'peixes';
            }
            if (catLower === 'rodent' || catLower === 'roedores') {
              return sp === 'rodent' || sp === 'roedor' || sp === 'roedores' || sp === 'hamster';
            }
            if (catLower === 'rabbit' || catLower === 'coelhos') {
              return sp === 'rabbit' || sp === 'coelho' || sp === 'coelhos';
            }
            if (catLower === 'turtle' || catLower === 'quelônios') {
              return sp === 'turtle' || sp === 'quelônio' || sp === 'quelonio' || sp === 'tartaruga' || sp === 'tartarugas';
            }
            return sp === catLower;
          });
        }
        setAnimais(list);
      }
      setLoading(false);
    }
    fetchAnimais();
  }, [categoria]);

  // Lógica de filtragem: filtra pelo nome ou pela cidade/localização
  const animaisFiltrados = animais.filter((animal) => {
    const termo = busca.toLowerCase();
    const nome = (animal.name || animal.nome || '').toLowerCase();
    const local = (animal.location || animal.cidade || '').toLowerCase();
    return nome.includes(termo) || local.includes(termo);
  });

  return (
    <div className="filtro-container" style={{ padding: '30px 20px', maxWidth: '1200px', margin: '0 auto' }}>
      <h2 style={{ marginBottom: '20px', fontSize: '1.8rem', color: 'var(--black-text-details)' }}>
        {categoria ? `Animais da categoria: ${categoria}` : 'Todos os Animais'}
      </h2>

      {/* Barra de Busca */}
      <input 
        type="text" 
        placeholder="Buscar por nome ou cidade..." 
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        style={{ 
            width: '100%', 
            padding: '12px 16px', 
            marginBottom: '28px', 
            borderRadius: '12px',
            border: '1px solid #ccc',
            fontSize: '1rem',
            outline: 'none',
            boxSizing: 'border-box'
        }}
      />

      {loading ? (
        <p style={{ textAlign: 'center', padding: '40px', color: 'var(--darkgray-background)' }}>Carregando animais...</p>
      ) : (
        <div className="catalog-grid">
          {animaisFiltrados.length > 0 ? (
            animaisFiltrados.map((animal) => (
              <AnimalCard key={animal.id} animal={animal} />
            ))
          ) : (
            <p style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px', color: 'var(--darkgray-background)' }}>
              Nenhum animal encontrado para esta categoria ou termo pesquisado.
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default FiltroAnimal;