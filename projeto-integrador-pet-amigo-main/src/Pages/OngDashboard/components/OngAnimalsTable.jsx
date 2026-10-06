import React, { useState } from 'react';
import { supabase } from '@/supabaseClient';
import { FaEdit, FaTrash, FaSadTear } from 'react-icons/fa';
import EditPetPopup from '../../pet-page/components/EditPetPopup';

function OngAnimalsTable({ animals, loading, onUpdate }) {
  const [selectedPetToEdit, setSelectedPetToEdit] = useState(null);
  const [isUpdatingStatusId, setIsUpdatingStatusId] = useState(null);

  // Função para pegar a foto de capa ou retornar um fallback
  const getCoverPhoto = (pet) => {
    if (pet.pet_photos && pet.pet_photos.length > 0) {
      const cover = pet.pet_photos.find(photo => photo.is_cover);
      return cover ? cover.url : pet.pet_photos[0].url;
    }
    return pet.species === 'cat' 
      ? 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=150&auto=format&fit=crop&q=60' 
      : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=150&auto=format&fit=crop&q=60';
  };

  const translateSpecies = (species) => {
    switch (species) {
      case 'dog': return 'Cachorro';
      case 'cat': return 'Gato';
      default: return species || 'Outro';
    }
  };

  const translateGender = (gender) => {
    switch (gender) {
      case 'male': return 'Macho';
      case 'female': return 'Fêmea';
      default: return gender || 'Outro';
    }
  };

  // Função para atualizar o status instantaneamente no Supabase
  const handleStatusChange = async (petId, newStatus) => {
    setIsUpdatingStatusId(petId);
    try {
      const { error } = await supabase
        .from('animals')
        .update({ status: newStatus })
        .eq('id', petId);

      if (error) throw error;
      
      // Notifica o componente pai para atualizar os dados
      await onUpdate();
    } catch (err) {
      console.error("Erro ao atualizar status:", err);
      alert(`Erro ao atualizar status: ${err.message}`);
    } finally {
      setIsUpdatingStatusId(null);
    }
  };

  // Função para deletar o pet
  const handleDeletePet = async (pet) => {
    if (window.confirm(`Tem certeza que deseja remover permanentemente o pet "${pet.name}"? Esta ação não poderá ser desfeita.`)) {
      try {
        // 1. Deletar as fotos físicas no Storage
        const { data: files, error: listError } = await supabase.storage
          .from('assets-db')
          .list(`animais/${pet.id}`);

        if (listError) {
          console.warn("Aviso ao listar fotos no Storage:", listError.message);
        }

        if (files && files.length > 0) {
          const filePaths = files.map(file => `animais/${pet.id}/${file.name}`);
          await supabase.storage.from('assets-db').remove(filePaths);
        }

        // 2. Deletar o registro de 'animals' (apaga em cascata as fotos na tabela 'pet_photos')
        const { error: deleteError } = await supabase
          .from('animals')
          .delete()
          .eq('id', pet.id);

        if (deleteError) throw deleteError;

        alert("Pet excluído com sucesso!");
        await onUpdate();
      } catch (err) {
        console.error("Erro ao deletar pet:", err);
        alert(`Erro ao deletar pet: ${err.message}`);
      }
    }
  };

  if (loading) {
    return (
      <div className="table-loading">
        <div style={{
          width: '35px',
          height: '35px',
          border: '3px solid rgba(38, 204, 107, 0.2)',
          borderTopColor: 'var(--green-primary)',
          borderRadius: '50%',
          animation: 'spin 1s infinite linear'
        }}></div>
        <p>Buscando animais cadastrados...</p>
      </div>
    );
  }

  return (
    <div className="ong-table-section">
      <h3 className="ong-table-title">🐾 Gerenciar Animais</h3>

      {animals.length === 0 ? (
        <div className="no-pets-placeholder">
          <div className="no-pets-icon"><FaSadTear /></div>
          <h4 className="no-pets-text">Sua ONG ainda não possui nenhum pet cadastrado para adoção.</h4>
          <p style={{ color: 'var(--darkgray-background)', fontSize: '0.9rem' }}>
            Cadastre um pet clicando no botão "Novo Cadastro" no topo da página.
          </p>
        </div>
      ) : (
        <div className="table-responsive">
          <table className="ong-table">
            <thead>
              <tr>
                <th>Animal</th>
                <th>Espécie</th>
                <th>Sexo</th>
                <th>Localização</th>
                <th>Status de Adoção</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {animals.map((pet) => (
                <tr key={pet.id}>
                  {/* Avatar + Nome */}
                  <td>
                    <div className="pet-info-cell">
                      <img 
                        src={getCoverPhoto(pet)} 
                        alt={pet.name} 
                        className="pet-table-avatar"
                      />
                      <div>
                        <div className="pet-table-name">{pet.name}</div>
                        <div className="pet-table-breed">{pet.breed || 'Sem raça definida'}</div>
                      </div>
                    </div>
                  </td>

                  {/* Espécie */}
                  <td>{translateSpecies(pet.species)}</td>

                  {/* Sexo */}
                  <td>{translateGender(pet.gender)}</td>

                  {/* Localização */}
                  <td>{pet.location || 'Não informada'}</td>

                  {/* Status Dropdown */}
                  <td>
                    <div className="status-select-wrapper">
                      <select
                        value={pet.status || 'available'}
                        onChange={(e) => handleStatusChange(pet.id, e.target.value)}
                        disabled={isUpdatingStatusId === pet.id}
                        className={`status-dropdown dropdown-${pet.status || 'available'}`}
                      >
                        <option value="available">Disponível</option>
                        <option value="in_process">Em Processo</option>
                        <option value="adopted">Adotado</option>
                      </select>
                    </div>
                  </td>

                  {/* Ações Rápidas */}
                  <td>
                    <div className="actions-cell-wrapper">
                      <button 
                        onClick={() => setSelectedPetToEdit(pet)}
                        className="btn-action btn-edit-action"
                        title="Editar Pet"
                      >
                        <FaEdit />
                      </button>
                      <button 
                        onClick={() => handleDeletePet(pet)}
                        className="btn-action btn-delete-action"
                        title="Excluir Pet"
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Renderiza o Popup de Edição dinamicamente se um pet for selecionado */}
      {selectedPetToEdit && (
        <EditPetPopup
          pet={selectedPetToEdit}
          onClose={() => setSelectedPetToEdit(null)}
          onPetUpdate={async () => {
            setSelectedPetToEdit(null);
            await onUpdate();
          }}
        />
      )}
    </div>
  );
}

export default OngAnimalsTable;
