import React, { useState, useEffect, useCallback } from 'react';
import { supabase } from '../../supabaseClient';
import { useAuth } from '@/context/AuthContext';
import { useNavigate } from 'react-router-dom';

import MissingMap from './components/missingmap.jsx';
import MissingList from './components/missinglist.jsx';
import MissingReportModal from './components/missingreportmodal.jsx';
import MyReportsModal from './components/myreportsmodal.jsx';
import './missinganimal.css'; 

import { TbMessageReportFilled } from "react-icons/tb";
import { TbReportSearch } from "react-icons/tb";

function MissingAnimalPage() {
    const [missingAnimals, setMissingAnimals] = useState([]);
    const [myReportedAnimals, setMyReportedAnimals] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);
    const [isMyReportsModalOpen, setIsMyReportsModalOpen] = useState(false);

    const { user } = useAuth();
    const navigate = useNavigate();

    const fetchMissingAnimals = useCallback(async () => {
        setLoading(true);
        // Busca na lista principal apenas os animais com status 'missing'
        const { data, error } = await supabase
            .from('missing_animals')
            .select('*')
            .eq('status', 'missing')
            .order('created_at', { ascending: false });
        
        if (error) {
            console.error('Erro ao buscar animais desaparecidos:', error);
        } else {
            const mockPhotos = {
                1: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=500', // Bolinha
                2: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500', // Frajola
                3: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=500', // Mel
                4: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&q=80&w=500'  // Thor
            };

            const normalizedData = (data || []).map(animal => ({
                ...animal,
                photo_url: mockPhotos[animal.id] || animal.photo_url
            }));
            
            setMissingAnimals(normalizedData);
        }
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchMissingAnimals();
    }, [fetchMissingAnimals]);

    const handleOpenMyReports = async () => {
        if (!user) {
            alert("Você precisa estar logado para ver seus reportes.");
            navigate('/auth');
            return;
        }
        
        // Busca todos os animais (missing e found) reportados pelo usuário logado
        const { data, error } = await supabase
            .from('missing_animals')
            .select('*')
            .eq('reporter_id', user.id)
            .order('created_at', { ascending: false });

        if (error) {
            alert("Erro ao buscar seus animais reportados.");
        } else {
            const mockPhotos = {
                1: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&q=80&w=500', // Bolinha
                2: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=500', // Frajola
                3: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&q=80&w=500', // Mel
                4: 'https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?auto=format&fit=crop&q=80&w=500'  // Thor
            };

            const normalizedData = (data || []).map(animal => ({
                ...animal,
                photo_url: mockPhotos[animal.id] || animal.photo_url
            }));

            setMyReportedAnimals(normalizedData);
            setIsMyReportsModalOpen(true);
        }
    };

    return (
        <div className="missing-animal-page">
            <h1 className="missingpage-title notranslate" translate="no">Animais Desaparecidos</h1>
            {loading ? (
                <div className="map-loading-placeholder">Carregando mapa...</div>
            ) : (
                <MissingMap animals={missingAnimals} />
            )}

            <div className='missingpage-user-actions'> 
                <button className='action-button primary notranslate' translate="no" onClick={() => setIsReportModalOpen(true)}>
                    <TbMessageReportFilled />
                    <span>Reportar Pet Perdido</span>
                </button>
                <button className='action-button secondary notranslate' translate="no" onClick={handleOpenMyReports}>
                    <TbReportSearch />
                    <span>Meus Pets Reportados</span>
                </button>
            </div>
            
            <MissingList animals={missingAnimals} loading={loading} />

            {isReportModalOpen && (
                <MissingReportModal 
                    onClose={() => setIsReportModalOpen(false)} 
                    onSuccess={fetchMissingAnimals}
                />
            )}

            {isMyReportsModalOpen && (
                <MyReportsModal 
                    animals={myReportedAnimals}
                    onClose={() => setIsMyReportsModalOpen(false)}
                    onUpdate={handleOpenMyReports}
                />
            )}
        </div>
    );
}

export default MissingAnimalPage;