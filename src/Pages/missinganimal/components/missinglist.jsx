import React from 'react';
import MissingCard from './missingcard.jsx';
import { buildWhatsAppNumber } from '@/utils/validators';

function MissingList({ animals, loading }) {
    if (loading) {
        return <p>Carregando lista...</p>;
    }

    return (
        <section className="missing-list-section">
            <h2 className="missing-list-title">Reportados Recentemente</h2>
            {animals.length === 0 ? (
                <p>Nenhum animal desaparecido encontrado.</p>
            ) : (
                <div className="missing-cards-grid">
                    {animals.map(animal => (
                        <MissingCard 
                            key={animal.id} 
                            animal={animal}
                            // Exemplo de ação: abrir um chat no WhatsApp com o dono
                            onInfoClick={(pet) => {
                                const whatsappNumber = buildWhatsAppNumber(pet.contact_phone);
                                if (!whatsappNumber) {
                                    alert('O responsável por este animal não informou telefone de contato.');
                                    return;
                                }
                                const message = `Olá! Tenho informações sobre o desaparecimento de ${pet.pet_name}.`;
                                const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
                                window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
                            }}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}

export default MissingList;