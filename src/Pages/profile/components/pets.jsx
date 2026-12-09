import React, { useState, useEffect } from 'react';
import { supabase } from '../../../supabaseClient';
import AnimalCard from '../../home/components/animalcard.jsx';

function Pets({ ownerId }) {
    const [myPets, setMyPets] = useState([]);
    const [loading, setLoading] = useState(true);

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
                <AnimalCard key={animal.id} animal={animal} />
            ))}
        </div>
    );
}

export default Pets;