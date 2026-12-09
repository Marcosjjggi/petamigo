import React, { useState, useEffect } from 'react';
import { supabase } from '../../../supabaseClient';

function Gallery({ ownerId }) {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGalleryImages = async () => {
            if (!ownerId) return;
            setLoading(true);

            // Busca os pets do usuário e suas respectivas fotos
            const { data, error } = await supabase
                .from('animals')
                .select(`
                    id,
                    pet_photos (url)
                `)
                .eq('owner_id', ownerId);

            if (error) {
                console.error('Erro ao buscar galeria de fotos:', error);
            } else {
                const allPhotos = [];
                data?.forEach(pet => {
                    pet.pet_photos?.forEach(photo => {
                        if (photo.url) {
                            allPhotos.push(photo.url);
                        }
                    });
                });
                setImages(allPhotos);
            }
            setLoading(false);
        };

        fetchGalleryImages();
    }, [ownerId]);

    if (loading) {
        return <div style={{ textAlign: 'center', padding: '30px', color: 'var(--darkgray-background)' }}>Carregando galeria...</div>;
    }

    if (images.length === 0) {
        return (
            <div style={{ textAlign: 'center', padding: '60px 20px', gridColumn: '1 / -1', width: '100%' }}>
                <p style={{ color: 'var(--darkgray-background)', fontSize: '1.10rem' }}>
                    Nenhuma foto cadastrada na sua galeria. 📸
                </p>
            </div>
        );
    }

    return (
        <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
            gap: '16px',
            width: '100%',
            padding: '10px 0'
        }}>
            {images.map((url, index) => (
                <div key={index} style={{
                    aspectRatio: '1',
                    borderRadius: '12px',
                    overflow: 'hidden',
                    boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
                }}>
                    <img 
                        src={url} 
                        alt={`Foto da galeria ${index + 1}`} 
                        style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            transition: 'transform 0.3s ease'
                        }}
                        onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.05)'}
                        onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                    />
                </div>
            ))}
        </div>
    );
}

export default Gallery;