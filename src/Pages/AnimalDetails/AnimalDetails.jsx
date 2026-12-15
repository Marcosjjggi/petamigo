import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '@/supabaseClient';
import { useAuth } from '@/context/AuthContext';
import { deleteAnimalWithPhotos } from '@/utils/deleteAnimal';
import { 
  FaMapMarkerAlt, 
  FaPaw, 
  FaVenusMars, 
  FaCalendarAlt, 
  FaTag, 
  FaWhatsapp, 
  FaArrowLeft, 
  FaHeartBroken,
  FaTrash
} from 'react-icons/fa';
import { buildWhatsAppNumber } from '@/utils/validators';
import FormAlert from '@/Components/FormAlert';
import './animalDetails.css';

const MOCK_NAMES = {
  1: 'Máximo',
  14: 'Amora',
  15: 'Hulk',
  16: 'Bob',
  18: 'Caramelo'
};

function AnimalDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  
  const [pet, setPet] = useState(null);
  const [owner, setOwner] = useState(null); // { profile, type } do responsável real
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [adoptError, setAdoptError] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Estado para controlar a imagem principal em destaque
  const [featuredPhoto, setFeaturedPhoto] = useState('');

  // Busca as informações do pet com relacionamento de fotos e do dono
  const fetchPetDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');

    try {
      const { data, error: fetchError } = await supabase
        .from('animals')
        .select(`
          *,
          pet_photos (*),
          owners (
            id,
            user_profiles (*),
            ong_profiles (*)
          )
        `)
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      // Busca o perfil REAL do responsável pelo pet (nunca o usuário da sessão)
      const ownerId = data.owner_id;
      let ownerResult = null;

      if (ownerId) {
        const { data: personProfile } = await supabase
          .from('user_profiles')
          .select('id, phone, display_name, avatar_url')
          .eq('id', ownerId)
          .maybeSingle();

        if (personProfile) {
          ownerResult = { profile: personProfile, type: 'PESSOA' };
        } else {
          const { data: ongProfile } = await supabase
            .from('ong_profiles')
            .select('id, phone, ong_name, avatar_url')
            .eq('id', ownerId)
            .maybeSingle();

          if (ongProfile) {
            ownerResult = { profile: ongProfile, type: 'ONG' };
          }
        }
      }

      // Fallback: usa os dados já embutidos na consulta do animal
      if (!ownerResult && data.owners) {
        const embedded = data.owners.user_profiles || data.owners.ong_profiles;
        if (embedded) {
          ownerResult = {
            profile: embedded,
            type: data.owners.user_profiles ? 'PESSOA' : 'ONG'
          };
        }
      }

      setOwner(ownerResult);
      setAdoptError('');
      setPet(data);
      
      // Define a foto de capa inicial em destaque
      const mockPhotos = {
        1: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=500',
        2: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=500',
        3: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&q=80&w=500',
        4: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&q=80&w=500',
        5: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=500'
      };

      const mockedUrl = mockPhotos[data.id];
      if (mockedUrl) {
        setFeaturedPhoto(mockedUrl);
      } else if (data.pet_photos && data.pet_photos.length > 0) {
        const cover = data.pet_photos.find(p => p.is_cover);
        setFeaturedPhoto(cover ? cover.url : data.pet_photos[0].url);
      } else {
        // Fallback se não houver foto
        setFeaturedPhoto(data.species === 'cat' 
          ? 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=800&auto=format&fit=crop&q=60' 
          : 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?w=800&auto=format&fit=crop&q=60'
        );
      }

    } catch (err) {
      console.error("Erro ao buscar detalhes do pet:", err);
      setError("Não foi possível carregar as informações deste pet. Ele pode ter sido removido ou o link está incorreto.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPetDetails();
  }, [fetchPetDetails]);

  // Formata o status para exibição
  const getStatusDetails = (status) => {
    switch (status) {
      case 'in_process':
        return { label: 'Em Processo de Adoção', class: 'in_process' };
      case 'adopted':
        return { label: 'Adotado 🎉', class: 'adopted' };
      case 'available':
      default:
        return { label: 'Disponível para Adoção', class: 'available' };
    }
  };

  // Traduz especificações
  const translateSpecies = (species) => {
    switch (species) {
      case 'dog': return 'Cachorro';
      case 'cat': return 'Gato';
      default: return species || 'Outra';
    }
  };

  const translateGender = (gender) => {
    switch (gender) {
      case 'male': return 'Macho';
      case 'female': return 'Fêmea';
      default: return gender || 'Outro';
    }
  };

  const formatAge = (months) => {
    if (!months) return 'Não informada';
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

  // Ação ao clicar no botão de adoção (prioriza o telefone do animal; usa o do responsável como fallback)
  const handleStartAdoption = () => {
    if (pet.status === 'adopted') return;

    const contactPhone = pet.contact_phone || owner?.profile?.phone;
    if (!contactPhone) {
      setAdoptError(owner?.profile
        ? "O responsável por este pet não informou telefone de contato."
        : "Não foi possível encontrar os dados do responsável por este pet.");
      return;
    }

    const sanitizedPhone = buildWhatsAppNumber(contactPhone);
    if (!sanitizedPhone) {
      setAdoptError("O responsável por este pet não informou telefone de contato.");
      return;
    }

    setAdoptError('');
    const message = `Olá! Tenho interesse em adotar o(a) ${pet.name} que vi no Pet Amigo.`;
    const whatsappUrl = `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;

    // Abre em nova janela
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  // Exclui o anúncio (somente para o responsável): fotos no Storage, pet_photos e animals
  const handleDeleteAnimal = async () => {
    if (!pet || isDeleting) return;

    const confirmed = window.confirm(
      `Tem certeza que deseja cancelar/excluir o anúncio de "${pet.name}"? Esta ação não pode ser desfeita.`
    );
    if (!confirmed) return;

    setIsDeleting(true);
    try {
      const { error: animalError } = await deleteAnimalWithPhotos(pet.id);
      if (animalError) {
        setAdoptError('Erro ao excluir o anúncio. Verifique suas permissões.');
        return;
      }
      navigate('/home');
    } catch (err) {
      console.error('Erro inesperado ao excluir o anúncio:', err);
      setAdoptError('Ocorreu um erro inesperado. Tente novamente.');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="pet-details-loading">
        <div style={{
          width: '45px',
          height: '45px',
          border: '4px solid rgba(38, 204, 107, 0.2)',
          borderTopColor: 'var(--green-primary)',
          borderRadius: '50%',
          animation: 'spin 1s infinite linear'
        }}></div>
        <p>Carregando perfil do animalzinho...</p>
      </div>
    );
  }

  if (error || !pet) {
    return (
      <div className="pet-details-error-card">
        <div className="error-card-icon"><FaHeartBroken /></div>
        <h2 className="error-card-title">Ops! Ocorreu um problema</h2>
        <p className="error-card-text">{error || "Não encontramos o pet solicitado."}</p>
        <Link to="/home" className="btn-adopt-action" style={{ textDecoration: 'none', maxWidth: '200px', margin: '0 auto' }}>
          ← Início
        </Link>
      </div>
    );
  }

  const statusInfo = getStatusDetails(pet.status);
  const ownerProfile = owner?.profile || null;
  const ownerType = owner?.type === 'ONG' ? "ONG Parceira" : "Protetor Independente";
  const ownerName = owner?.type === 'ONG' ? ownerProfile?.ong_name : ownerProfile?.display_name;
  const ownerAvatar = ownerProfile?.avatar_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=60';
  const displayName = MOCK_NAMES[pet.id] || pet.name;
  const ownerWhatsapp = buildWhatsAppNumber(pet.contact_phone || ownerProfile?.phone || '');
  const isAdopted = pet.status === 'adopted';
  const contactUnavailable = !isAdopted && !ownerWhatsapp;
  const isPetOwner = Boolean(user?.id && pet.owner_id && user.id === pet.owner_id);

  return (
    <div className="pet-details-layout">
      {/* Coluna 1: Galeria de Fotos */}
      <section className="pet-gallery-column">
        {/* Botão Voltar */}
        <Link className="back-link" to="/home">← Início</Link>

        {/* Imagem em Destaque */}
        <div className="pet-featured-image-wrapper">
          <img 
            src={featuredPhoto} 
            alt={displayName} 
            className="pet-featured-image" 
          />
        </div>

        {/* Miniaturas */}
        {pet.pet_photos && pet.pet_photos.length > 1 && pet.id > 5 && (
          <div className="pet-gallery-thumbnails">
            {pet.pet_photos.map((photo) => (
              <img
                key={photo.id}
                src={photo.url}
                alt={`Miniatura do ${pet.name}`}
                className={`pet-thumbnail ${featuredPhoto === photo.url ? 'active' : ''}`}
                onClick={() => setFeaturedPhoto(photo.url)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Coluna 2: Informações Técnicas */}
      <section className="pet-info-column">
        {/* Título & Status */}
        <div className="pet-title-header">
          <h1 className="pet-name-title">{displayName}</h1>
          <span className={`status-badge ${statusInfo.class}`}>{statusInfo.label}</span>
        </div>

        {/* Grid de Especificações */}
        <div className="pet-specs-grid">
          {/* Espécie */}
          <div className="pet-spec-card">
            <div className="pet-spec-icon-wrapper"><FaPaw /></div>
            <div>
              <div className="pet-spec-label">Espécie</div>
              <div className="pet-spec-value">{translateSpecies(pet.species)}</div>
            </div>
          </div>

          {/* Raça */}
          <div className="pet-spec-card">
            <div className="pet-spec-icon-wrapper"><FaTag /></div>
            <div>
              <div className="pet-spec-label">Raça</div>
              <div className="pet-spec-value">{pet.breed || 'SRD'}</div>
            </div>
          </div>

          {/* Sexo */}
          <div className="pet-spec-card">
            <div className="pet-spec-icon-wrapper"><FaVenusMars /></div>
            <div>
              <div className="pet-spec-label">Sexo</div>
              <div className="pet-spec-value">{translateGender(pet.gender)}</div>
            </div>
          </div>

          {/* Idade */}
          <div className="pet-spec-card">
            <div className="pet-spec-icon-wrapper"><FaCalendarAlt /></div>
            <div>
              <div className="pet-spec-label">Idade</div>
              <div className="pet-spec-value">{formatAge(pet.age)}</div>
            </div>
          </div>
        </div>

        {/* Localização */}
        <div>
          <h4 className="pet-info-section-title">Localização</h4>
          <span className="pet-location-text">
            <FaMapMarkerAlt style={{ color: 'var(--green-primary)' }} />
            {pet.location || 'Localização não cadastrada'}
          </span>
        </div>

        {/* Descrição */}
        <div>
          <h4 className="pet-info-section-title">História e Cuidados</h4>
          <p className="pet-description-text">
            {pet.description || `${displayName} está esperando por um lar cheio de amor e carinho. Que tal dar uma chance a ele(a)?`}
          </p>
        </div>

        {/* Card do Responsável */}
        {ownerProfile && (
          <div>
            <h4 className="pet-info-section-title">Responsável pelo Pet</h4>
            <div className="pet-responsible-card">
              <img src={ownerAvatar} alt={ownerName} className="responsible-avatar" />
              <div className="responsible-info">
                <span className="responsible-type">{ownerType}</span>
                <span className="responsible-name">{ownerName || "Nome não informado"}</span>
              </div>
            </div>
          </div>
        )}

        {/* Aviso de contato indisponível */}
        {contactUnavailable && (
          <FormAlert message="O responsável por este pet não informou telefone de contato. Entre em contato pelo perfil dele(a) ou tente novamente mais tarde." />
        )}
        {adoptError && <FormAlert message={adoptError} />}

        {/* Botão de Ação Principal */}
        <button
          onClick={handleStartAdoption}
          disabled={isAdopted || contactUnavailable}
          className="btn-adopt-action"
        >
          {isAdopted ? (
            <>Este pet já foi adotado! 🎉</>
          ) : contactUnavailable ? (
            <>Contato indisponível</>
          ) : (
            <>Iniciar Processo de Adoção <FaWhatsapp /></>
          )}
        </button>

        {/* Botão de Cancelar / Excluir Anúncio — sempre visível para o responsável */}
        {isPetOwner && (
          <button
            type="button"
            onClick={handleDeleteAnimal}
            disabled={isDeleting}
            className="btn-delete-adoption"
          >
            <FaTrash />
            {isDeleting ? 'Excluindo...' : 'Cancelar / Excluir Anúncio'}
          </button>
        )}
      </section>
    </div>
  );
}

export default AnimalDetails;
