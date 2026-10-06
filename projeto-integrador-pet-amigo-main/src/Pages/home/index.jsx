import React, { useState, useEffect } from "react";
import "./home.css";
import Top from "./components/top.jsx";
import Carousel from "./components/carousel.jsx";
import Catalog from "./components/catalog.jsx";
import Categories from "./components/categories.jsx";
import { supabase } from "../../supabaseClient";

function Home() {
    const [searchTerm, setSearchTerm] = useState('');
    const [animais, setAnimais] = useState([]);
    const [loading, setLoading] = useState(true); // Começa como true
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);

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
                onOpenSidebar={() => setIsSidebarOpen(true)} 
            />
            <Carousel />
            <Categories selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} />
            {/* O Catalog agora só recebe os dados filtrados para exibir */}
            <Catalog 
                animais={filteredPets} 
                loading={loading} 
                onClearFilters={handleClearFilters} 
            />
        </div>
    );
}

export default Home;