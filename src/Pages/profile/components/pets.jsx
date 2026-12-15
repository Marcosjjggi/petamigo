import React, { useState, useEffect } from 'react';
import { supabase } from '../../../supabaseClient';
import { useAuth } from '@/context/AuthContext';
import { deleteAnimalWithPhotos } from '@/utils/deleteAnimal';
import AnimalCard from '../../home/components/animalcard.jsx';

function Pets({ ownerId }) {
    const { user } = useAuth();
    const [myPets, setMyPets] = useState([]);
    const [loading, setLoading] = useState(true);
    const isOwnProfile = Boolean(user?.id && ownerId && user.id === ownerId);

    // Exclui o animal e remove do estado local (mesmo fluxo da Home)
    const handleDeleteAnimal = async (animalId, animalName) => {
        const confirmed = window.confirm(
            `Tem certeza que deseja excluir o pet "${animalName}"? Esta ação não pode ser desfeita.`
        );
        if (!confirmed) return;

        try {
            const { error: animalError } = await deleteAnimalWithPhotos(animalId);
            if (animalError) {
                alert('Erro ao excluir o pet. Verifique suas permissões.');
                return;
            }
            setMyPets(prev => prev.filter(a => a.id !== animalId));
        } catch (err) {
            console.error('Erro inesperado ao deletar:', err);
            alert('Ocorreu um erro inesperado. Tente novamente.');
        }
    };

    useEffect(() => {
        const fetchMyPets = async () => {
            if (!ownerId) return;
            setLoading(true);
            
            const { data, error } = await supabase
                .from('animals')
                .select(`
                    *,
                    pet_photos (*)
                `)
                .eq('owner_id', ownerId);

            if (error) {
                console.error('Erro ao buscar pets do usuário:', error);
            } else {
                setMyPets(data || []);
            }
            setLoading(false);
        };

        fetchMyPets();
    }, [ownerId]);

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '30px', color: 'var(--darkgray-background)' }}>Carregando pets...</div>;
    }

    if (myPets.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '60px 20px', gridColumn: '1 / -1', width: '100%' }}>
                <p style={{ color: 'var(--darkgray-background)', fontSize: '1.10rem' }}>
                    Você ainda não cadastrou nenhum pet para adoção. 🐾
                </p>
            </div>
        );
    }

    return (
        <div className="catalog-grid" style={{ width: '100%' }}>
            {myPets.map(animal => (
                <AnimalCard
                    key={animal.id}
                    animal={animal}
                    onDeleteAnimal={isOwnProfile ? handleDeleteAnimal : undefined}
                    currentProfileId={isOwnProfile ? user?.id : undefined}
                />
            ))}
        </div>
    );
}

export default Pets;