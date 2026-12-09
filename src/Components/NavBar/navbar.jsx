import React, { useState, useEffect } from "react";
import "./navbar.css";
import { NavLink, useNavigate } from "react-router-dom"; 
import { supabase } from "../../supabaseClient";
import { useAuth } from "@/context/AuthContext"; // Importa o hook de autenticação

// Ícones
import { TbSettingsFilled, TbMoonFilled, TbSunFilled } from "react-icons/tb";
import { FaUser, FaHeart } from "react-icons/fa";
import { HiVideoCamera } from "react-icons/hi";
import { GoHomeFill } from "react-icons/go";
import { LuLogOut } from "react-icons/lu";
import { MdError } from "react-icons/md";
import { FaShieldDog } from "react-icons/fa6";
import { FaShield } from "react-icons/fa6";
import logo from "@/assets/logo.png";
import { IoChatbubbles } from "react-icons/io5";


// Função para obter o tema inicial (escuro ou claro)
const getInitialTheme = () => {
    if (typeof window !== 'undefined' && window.localStorage) {
        const storedPrefs = window.localStorage.getItem('theme');
        if (typeof storedPrefs === 'string') {
            return storedPrefs === 'dark';
        }
        const userMedia = window.matchMedia('(prefers-color-scheme: dark)');
        if (userMedia.matches) {
            return true;
        }
    }
    return false;
};

function Navbar() {
    const [isNightMode, setIsNightMode] = useState(getInitialTheme);
    const navigate = useNavigate();
    const { profile } = useAuth(); // Pega os dados do perfil do usuário logado

    useEffect(() => {
        if (isNightMode) {
            document.documentElement.setAttribute('data-theme', 'dark');
            window.localStorage.setItem('theme', 'dark');
        } else {
            document.documentElement.removeAttribute('data-theme');
            window.localStorage.setItem('theme', 'light');
        }
    }, [isNightMode]);

    const toggleNightMode = () => {
        setIsNightMode(prevMode => !prevMode);
    };

    const handleSignOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.error('Erro ao fazer logout:', error);
        } else {
            navigate('/'); 
        }
    };

    return (
        <nav className="sidebar">
            {/* LISTA DE LINKS PRINCIPAIS */}
            <ul className="sidebar-main-links">
                <li className="sidebar-item-logo">
                    <NavLink to="/home" className="sidebar-logo" end>
                        <span className="sidebar-icon">
                            <img src={logo} alt="petamigologo" />
                        </span>
                        <h3 className="sidebar-text-logo notranslate" translate="no">Pet Amigo</h3>
                    </NavLink>
                </li>
                
                <li className="sidebar-item">
                    <NavLink to="/home" end>
                        <span className="sidebar-icon"><GoHomeFill /></span>
                        <span className="sidebar-text notranslate" translate="no">Início</span>
                    </NavLink>
                </li>
                <li className="sidebar-item">
                    <a href="https://www.instagram.com/petamigo.sejabemvindo/" target="_blank" rel="noopener noreferrer">
                        <span className="sidebar-icon"><HiVideoCamera /></span>
                        <span className="sidebar-text notranslate" translate="no">Feed</span>
                    </a>
                </li>
                <li className="sidebar-item">
                   <NavLink to="/missinganimal">
                       <span className="sidebar-icon"><MdError /></span>
                       <span className="sidebar-text notranslate" translate="no">Desaparecidos</span>
                   </NavLink>
                </li>
                <li className="sidebar-item">
                    <NavLink to="/profile">
                        <span className="sidebar-icon"><FaUser /></span>
                        <span className="sidebar-text notranslate" translate="no">Perfil</span>
                    </NavLink>
                </li>
                <li className="sidebar-item">
                    <NavLink to="/community">
                        <span className="sidebar-icon"><IoChatbubbles /></span>
                        <span className="sidebar-text notranslate" translate="no">Comunidade</span>
                    </NavLink>
                </li>
                <li className="sidebar-item">
                    <NavLink to="/match">
                        <span className="sidebar-icon"><FaHeart /></span>
                        <span className="sidebar-text notranslate" translate="no">Match de Adoção</span>
                    </NavLink>
                </li>
                {profile && profile.user_type === 'ONG' && (
                    <li className="sidebar-item">
                        <NavLink to="/ong-dashboard">
                            <span className="sidebar-icon"><FaShieldDog /></span>
                            <span className="sidebar-text notranslate" translate="no">Painel ONG</span>
                        </NavLink>
                    </li>
                )}
            </ul>

            {/* LISTA DE LINKS DO RODAPÉ */}
            <ul className="sidebar-footer">
                {/* Renderização Condicional do Botão de Moderação */}
                {profile && profile.role === 'admin' && (
                    <li className="sidebar-item">
                        <NavLink to="/panel">
                            <span className="sidebar-icon"><FaShield /></span>
                            <span className="sidebar-text notranslate" translate="no">Moderação</span>
                        </NavLink>
                    </li>
                )}
                
                <li className="sidebar-item">
                    <NavLink to="/settings">
                        <span className="sidebar-icon"><TbSettingsFilled /></span>
                        <span className="sidebar-text notranslate" translate="no">Configurações</span>
                    </NavLink>
                </li>
                <li className="sidebar-item night-mode-item" onClick={toggleNightMode}>
                    <span className="sidebar-icon">{isNightMode ? <TbSunFilled /> : <TbMoonFilled />}</span>
                    <span className="sidebar-text notranslate" translate="no">Modo Noturno</span>
                    <label className="switch" onClick={e => e.stopPropagation()}>
                        <input type="checkbox" checked={isNightMode} onChange={toggleNightMode} id="night-mode-toggle" name="nightMode" />
                        <span className="slider"></span>
                    </label>
                </li>
                <li className="sidebar-item">
                    <button onClick={handleSignOut} className="logout-button">
                        <span className="sidebar-icon"><LuLogOut /></span>
                        <span className="sidebar-text notranslate" translate="no">Logout</span>
                    </button>
                </li>
            </ul>
        </nav>
    );
}

export default Navbar;