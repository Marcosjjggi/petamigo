import React, { useState, useEffect } from "react";
import "./home.css";
import Top from "./components/top.jsx";
import Carousel from "./components/carousel.jsx";
import Catalog from "./components/catalog.jsx";
import Categories from "./components/categories.jsx";
import { supabase } from "../../supabaseClient";
import { useAuth } from "@/context/AuthContext";

function Home() {
    const { profile } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');
    const [animais, setAnimais] = useState([]);
    const [loading, setLoading] = useState(true); // Começa como true
    const [selectedCategory, setSelectedCategory] = useState(null);

    // Exclui um animal do banco e remove do estado local imediatamente
    const handleDeleteAnimal = async (animalId, animalName) => {
        const confirmed = window.confirm(
            `Tem certeza que deseja excluir o pet "${animalName}"? Esta ação não pode ser desfeita.`
        );
        if (!confirmed) return;

        try {
            // 1. Deleta os arquivos físicos das fotos no Storage (mesmo padrão da OngAnimalsTable)
            try {
                const { data: files, error: listError } = await supabase.storage
                    .from('assets-db')
                    .list(`animais/${animalId}`);

                if (listError) {
                    console.warn('Aviso ao listar fotos no Storage:', listError.message);
                }

                if (files && files.length > 0) {
                    const filePaths = files.map(file => `animais/${animalId}/${file.name}`);
                    const { error: removeError } = await supabase.storage.from('assets-db').remove(filePaths);
                    if (removeError) {
                        console.warn('Aviso ao remover fotos do Storage (continuando):', removeError.message);
                    }
                }
            } catch (storageErr) {
                console.warn('Aviso: exceção ao remover fotos do Storage (continuando):', storageErr);
            }

            // 2. Deleta os registros das fotos na tabela 'pet_photos'
            try {
                const { error: photoError } = await supabase
                    .from('pet_photos')
                    .delete()
                    .eq('pet_id', animalId);

                if (photoError) {
                    console.warn('Aviso: não foi possível deletar fotos do pet (continuando):', photoError.message);
                }
            } catch (photoErr) {
                console.warn('Aviso: exceção ao deletar fotos (continuando):', photoErr);
            }

            // 3. Deleta o animal — este passo é obrigatório
            const { error: animalError } = await supabase
                .from('animals')
                .delete()
                .eq('id', animalId);

            if (animalError) {
                console.error('Erro ao deletar animal:', animalError);
                alert('Erro ao excluir o pet. Verifique suas permissões.');
                return;
            }

            // 4. Remove do estado local — sem reload de página
            setAnimais(prev => prev.filter(a => a.id !== animalId));

        } catch (err) {
            console.error('Erro inesperado ao deletar:', err);
            alert('Ocorreu um erro inesperado. Tente novamente.');
        }
    };

    // useEffect agora busca os animais com base no searchTerm
    useEffect(() => {
        const fetchAnimals = async () => {
            setLoading(true);
            
            let query = supabase
                .from('animals')
                .select(`*, pet_photos(*)`);

            // Se houver um termo de busca, adiciona o filtro
            if (searchTerm) {
                // Usando 'ilike' para busca case-insensitive
                query = query.ilike('name', `%${searchTerm}%`);
            }

            const { data, error } = await query.limit(15);
            
            if (error) {
                console.error('Erro ao buscar animais:', error);
                setAnimais([]);
            } else {
                setAnimais(data || []);
            }
            setLoading(false);
        };
        
        fetchAnimals();
    }, [searchTerm]); // Re-executa a busca sempre que o searchTerm mudar

    // Filtra os pets localmente com base na categoria selecionada (com normalização robusta)
    const filteredPets = selectedCategory
        ? animais.filter(animal => {
            if (!animal.species) return false;
            const sp = animal.species.toLowerCase();
            
            if (selectedCategory === 'dog') {
                return sp === 'dog' || sp === 'cão' || sp === 'cao' || sp === 'cães' || sp === 'caes' || sp === 'cachorro' || sp === 'cachorros';
            }
            if (selectedCategory === 'cat') {
                return sp === 'cat' || sp === 'gato' || sp === 'gatos';
            }
            if (selectedCategory === 'aves') {
                return sp === 'bird' || sp === 'birds' || sp === 'aves' || sp === 'pássaro' || sp === 'passaro' || sp === 'pássaros' || sp === 'passaros';
            }
            if (selectedCategory === 'fish') {
                return sp === 'fish' || sp === 'peixe' || sp === 'peixes';
            }
            if (selectedCategory === 'rodent') {
                return sp === 'rodent' || sp === 'roedor' || sp === 'roedores' || sp === 'hamster';
            }
            if (selectedCategory === 'lizard') {
                return sp === 'lizard' || sp === 'lagarto' || sp === 'lagartos';
            }
            if (selectedCategory === 'amphibian') {
                return sp === 'amphibian' || sp === 'anfíbio' || sp === 'anfibio' || sp === 'anfíbios' || sp === 'anfibios';
            }
            if (selectedCategory === 'rabbit') {
                return sp === 'rabbit' || sp === 'coelho' || sp === 'coelhos';
            }
            if (selectedCategory === 'turtle') {
                return sp === 'turtle' || sp === 'quelônio' || sp === 'quelonio' || sp === 'quelônios' || sp === 'quelonios' || sp === 'tartaruga' || sp === 'tartarugas';
            }
            
            return sp === selectedCategory.toLowerCase();
        })
        : animais;

    const handleClearFilters = () => {
        setSelectedCategory(null);
        setSearchTerm('');
    };

    return (
        <div className="home-page">
            {/* Passa o estado e as funções de controle para o Top.jsx */}
            <Top 
                searchTerm={searchTerm} 
                setSearchTerm={setSearchTerm} 
            />
            <Carousel />
            <Categories selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} />
            {/* O Catalog agora só recebe os dados filtrados para exibir */}
            <Catalog 
                animais={filteredPets} 
                loading={loading} 
                onClearFilters={handleClearFilters}
                onDeleteAnimal={handleDeleteAnimal}
                currentProfileId={profile?.id}
            />
        </div>
    );
}

export default Home;