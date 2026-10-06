import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/supabaseClient';
import { useAuth } from '@/context/AuthContext';
import OngAnimalsTable from './components/OngAnimalsTable';
import { 
  FaPlus, 
  FaDog, 
  FaCheck, 
  FaHourglassHalf, 
  FaHeart 
} from 'react-icons/fa';
import './ongDashboard.css';

function OngDashboard() {
  const { profile } = useAuth();
  const [animals, setAnimals] = useState([]);
  const [loading, setLoading] = useState(true);

  // Função para buscar os animais da ONG
  const fetchAnimals = useCallback(async () => {
    if (!profile) {
      setLoading(false);
      return;
    }
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from('animals')
        .select(`
          *,
          pet_photos (*)
        `)
        .eq('owner_id', profile.id)
        .order('id', { ascending: false });

      if (error) throw error;
      setAnimals(data || []);
    } catch (err) {
      console.error("Erro ao buscar animais no dashboard da ONG:", err);
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    fetchAnimals();
  }, [fetchAnimals]);

  // Cálculos de métricas rápidas
  const getMetrics = () => {
    const total = animals.length;
    const available = animals.filter(pet => !pet.status || pet.status === 'available').length;
    const inProcess = animals.filter(pet => pet.status === 'in_process').length;
    const adopted = animals.filter(pet => pet.status === 'adopted').length;

    return { total, available, inProcess, adopted };
  };

  const metrics = getMetrics();
  const nameToDisplay = profile?.ong_name || profile?.display_name || "ONG";

  return (
    <div className="ong-dashboard-container">
      {/* Header do Dashboard */}
      <header className="ong-dashboard-header">
        <div>
          <h1 className="ong-title">Olá, {nameToDisplay}! 🐾</h1>
          <p className="ong-subtitle">Gerencie os pets do seu abrigo e acompanhe os processos de adoção.</p>
        </div>
        <Link to="/cadastro-animal" className="btn-add-pet">
          <FaPlus /> Cadastrar Novo Pet
        </Link>
      </header>

      {/* Grid de Métricas */}
      <section className="ong-metrics-grid">
        {/* Total de Pets */}
        <div className="ong-metric-card metric-total">
          <div className="metric-icon-wrapper">
            <FaDog />
          </div>
          <div className="metric-info">
            <span className="metric-title">Total de Pets</span>
            <span className="metric-value">{metrics.total}</span>
          </div>
        </div>

        {/* Disponíveis */}
        <div className="ong-metric-card metric-available">
          <div className="metric-icon-wrapper">
            <FaHeart />
          </div>
          <div className="metric-info">
            <span className="metric-title">Disponíveis</span>
            <span className="metric-value">{metrics.available}</span>
          </div>
        </div>

        {/* Em Processo */}
        <div className="ong-metric-card metric-process">
          <div className="metric-icon-wrapper">
            <FaHourglassHalf />
          </div>
          <div className="metric-info">
            <span className="metric-title">Em Processo</span>
            <span className="metric-value">{metrics.inProcess}</span>
          </div>
        </div>

        {/* Adotados */}
        <div className="ong-metric-card metric-adopted">
          <div className="metric-icon-wrapper">
            <FaCheck />
          </div>
          <div className="metric-info">
            <span className="metric-title">Adotados</span>
            <span className="metric-value">{metrics.adopted}</span>
          </div>
        </div>
      </section>

      {/* Tabela de Gerenciamento */}
      <section>
        <OngAnimalsTable 
          animals={animals} 
          loading={loading} 
          onUpdate={fetchAnimals} 
        />
      </section>
    </div>
  );
}

export default OngDashboard;
