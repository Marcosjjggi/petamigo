import React, { useState } from 'react';
import { IoLocationSharp } from "react-icons/io5";
import { Link } from 'react-router-dom';
import { FaTrash } from 'react-icons/fa';
import DefaultPetImage from '@/assets/error-image.png';

function AnimalCard({ animal, onDeleteAnimal, currentProfileId }) {
    const [isDeleting, setIsDeleting] = useState(false);

    const mockPhotos = {
        1: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=500',
        2: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&q=80&w=500',
        3: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&q=80&w=500',
        4: 'https://images.unsplash.com/photo-1537151608828-ea2b11777ee8?auto=format&fit=crop&q=80&w=500',
        5: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&q=80&w=500'
    };

    const photos = animal.pet_photos || [];
    let photoUrl = mockPhotos[animal.id];

    if (!photoUrl) {
        if (photos.length > 0) {
            const coverPhoto = photos.find(p => p.is_cover === true);
            photoUrl = coverPhoto ? coverPhoto.url : photos[0].url;
        } else {
            photoUrl = DefaultPetImage;
        }
    }

    const mockNames = {
        1: 'Máximo',
        14: 'Amora',
        15: 'Hulk',
        16: 'Bob',
        18: 'Caramelo'
    };
    const displayName = mockNames[animal.id] || animal.name;

    // Só exibe o botão de excluir se o usuário logado for o dono do pet
    const isOwner = currentProfileId && animal.owner_id && currentProfileId === animal.owner_id;

    const handleDeleteClick = async (e) => {
        // Impede que o clique no botão de deletar navegue para a página do animal
        e.preventDefault();
        e.stopPropagation();

        if (!onDeleteAnimal || isDeleting) return;

        setIsDeleting(true);
        await onDeleteAnimal(animal.id, displayName);
        // Se o componente ainda estiver montado após a deleção, restaura o estado
        setIsDeleting(false);
    };

    return (
        <Link to={`/animal/${animal.id}`} className="animal-card" style={{ position: 'relative' }}>
            <img
                src={photoUrl}
                alt={`Foto do ${displayName}`}
                onError={(e) => { e.currentTarget.src = DefaultPetImage; }}
            />

            {/* Botão de excluir — visível apenas para o dono */}
            {isOwner && onDeleteAnimal && (
                <button
                    onClick={handleDeleteClick}
                    disabled={isDeleting}
                    title="Excluir pet"
                    className="animal-card-delete-btn"
                >
                    {isDeleting ? (
                        <span className="animal-card-delete-spinner" />
                    ) : (
                        <FaTrash />
                    )}
                </button>
            )}

            <div className="animal-info">
                <h3>{displayName}</h3>
                <p className="animal-breed">{animal.breed} • {animal.species}</p>
                {animal.location && (
                    <p className="animal-location">
                        <IoLocationSharp /> 
                        {animal.location}
                    </p>
                )}
            </div>
        </Link>
    );
}

export default AnimalCard;