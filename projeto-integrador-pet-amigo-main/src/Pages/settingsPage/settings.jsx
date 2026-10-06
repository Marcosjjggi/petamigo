import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./settings.css";
import { supabase } from "../../supabaseClient";

// Ícones
import { 
    IoSettingsOutline, 
    IoShieldCheckmarkOutline, 
    IoNotificationsOutline, 
    IoPersonOutline 
} from "react-icons/io5";
import { IoIosArrowDown } from "react-icons/io";
import { FiInfo } from "react-icons/fi";
import { PiSignOutBold } from "react-icons/pi";

// Componentes de conteúdo das seções
import AccountInfo from "./components/accountinfo.jsx";
import ProfileInfo from "./components/profileinfo.jsx";
import SecurityInfo from "./components/securityinfo.jsx";
import NotificationsInfo from "./components/notifications.jsx";

// Lista de seções para o accordion
const settingsSections = [
    {
        id: "profile",
        title: "Informações do Perfil",
        subtitle: "Gerencie seus dados pessoais e foto de perfil",
        Icon: IoPersonOutline,
        Content: ProfileInfo,
    },
    {
        id: "account",
        title: "Dados da Conta",
        subtitle: "Altere sua senha e preferências de e-mail",
        Icon: IoSettingsOutline,
        Content: AccountInfo,
    },
    {
        id: "security",
        title: "Segurança e Privacidade",
        subtitle: "Controle de visibilidade e dados",
        Icon: IoShieldCheckmarkOutline,
        Content: SecurityInfo,
    },
    {
        id: "notifications",
        title: "Notificações",
        subtitle: "Avisos sobre novos pets disponíveis",
        Icon: IoNotificationsOutline,
        Content: NotificationsInfo,
    },
];

function Settings() {
    const [openSection, setOpenSection] = useState("profile");
    const navigate = useNavigate(); // Hook para navegação

    const handleToggleSection = (sectionId) => {
        setOpenSection((prevOpenSection) => (prevOpenSection === sectionId ? null : sectionId));
    };

    // Função para realizar o logout do usuário
    const handleSignOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (error) {
            console.error('Erro ao fazer logout:', error);
            alert('Não foi possível sair. Tente novamente.');
        } else {
            // Redireciona para a página de autenticação após o logout bem-sucedido
            navigate('/auth'); 
        }
    };

    return (
        <div className="settings-container">
            <header className="settings-page-header">
                <h1 className="notranslate" translate="no">Configurações</h1>
            </header>

            <div className="settings-list">
                {settingsSections.map(({ id, title, subtitle, Icon, Content }) => (
                    <div className="settings-section" key={id}>
                        <div
                            className={`settings-header ${openSection === id ? "open" : ""}`}
                            onClick={() => handleToggleSection(id)}
                        >
                            <div className="settings-title">
                                <Icon />
                                <div className="settings-title-text">
                                    <h2 className="notranslate" translate="no">{title}</h2>
                                    <span className="settings-subtitle notranslate" translate="no">{subtitle}</span>
                                </div>
                            </div>
                            <IoIosArrowDown className="arrow-icon" />
                        </div>

                        <div className={`settings-content ${openSection === id ? "open" : ""}`}>
                            <div className="settings-content-inner">
                                <Content />
                            </div>
                        </div>
                    </div>
                ))}

                {/* Link Estático: Sobre o Pet Amigo */}
                <Link to="/" className="settings-section static-link">
                    <div className="settings-header">
                        <div className="settings-title">
                            <FiInfo />
                            <div className="settings-title-text">
                                <h2 className="notranslate" translate="no">Sobre o Pet Amigo</h2>
                                <span className="settings-subtitle notranslate" translate="no">Projeto desenvolvido por alunos do IFPI - Campus Picos</span>
                            </div>
                        </div>
                    </div>
                </Link>

                {/* Botão Funcional: Sair */}
                <button 
                    className="settings-section static-button"
                    onClick={handleSignOut}
                >
                    <div className="settings-header">
                        <div className="settings-title">
                            <PiSignOutBold />
                            <div className="settings-title-text">
                                <h2 className="notranslate" translate="no">Sair</h2>
                                <span className="settings-subtitle notranslate" translate="no">Desconectar da sua conta no aplicativo</span>
                            </div>
                        </div>
                    </div>
                </button>
            </div>
        </div>
    );
}

export default Settings;