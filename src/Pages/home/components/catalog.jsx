import React from 'react';
import AnimalCard from './animalcard.jsx';
import { FaArrowRight } from "react-icons/fa";

const SkeletonCard = () => (
    <div className="animal-card skeleton">
        <div className="skeleton-img"></div>
        <div className="skeleton-info">
            <div className="skeleton-text"></div>
            <div className="skeleton-text short"></div>
        </div>
    </div>
);

function Catalog({ animais = [], loading = false, onClearFilters, onDeleteAnimal, currentProfileId }) {
    
    const handleSeeAllClick = (e) => {
        e.preventDefault();
        if (onClearFilters) {
            onClearFilters();
        }
    };

    if (loading) {
        return (
            <section className="catalog-container">
                <header className="catalog-header">
                    <h1>Encontre seu novo amigo:</h1>
                    <a href="#" onClick={handleSeeAllClick} className="see-all-link">
                        <span>Ver todos</span>
                        <FaArrowRight />
                    </a>
                </header>
                <div className="catalog-grid">
                    {Array.from({ length: 8 }).map((_, index) => <SkeletonCard key={index} />)}
                </div>
            </section>
        );
    }

    return ( 
        <section className="catalog-container">
            <header className="catalog-header"> 
                <h1>Encontre seu novo amigo:</h1>
                <a href="#" onClick={handleSeeAllClick} className="see-all-link">
                    <span>Ver todos</span>
                    <FaArrowRight />
                </a>
            </header>
            <div className="catalog-grid">
                {animais.length > 0 ? (
                    animais.map(animal => (
                        <AnimalCard
                            key={animal.id}
                            animal={animal}
                            onDeleteAnimal={onDeleteAnimal}
                            currentProfileId={currentProfileId}
                        />
                    ))
                ) : (
                    <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '40px 20px' }}>
                        <p style={{ color: 'var(--darkgray-background)', fontSize: '1.1rem', marginBottom: '16px' }}>
                            Nenhum animal para adoção encontrado com estes filtros.
                        </p>
                        <button 
                            onClick={onClearFilters} 
                            style={{ 
                                background: 'var(--green-primary)', 
                                color: 'white', 
                                border: 'none', 
                                padding: '10px 20px', 
                                borderRadius: '10px', 
                                cursor: 'pointer',
                                fontWeight: 'bold',
                                fontSize: '0.95rem',
                                transition: 'opacity 0.2s'
                            }}
                            onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                            onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                        >
                            Limpar Filtros e Ver Todos
                        </button>
                    </div>
                )}
            </div>
            {animais.length > 0 && (
                <div className='see-all-link-mobile'>
                    <a href="#" onClick={handleSeeAllClick} className="see-all-link">
                        <span>Ver todos</span>
                        <FaArrowRight />
                    </a>
                </div>
            )}
        </section>
    );
}

export default Catalog;