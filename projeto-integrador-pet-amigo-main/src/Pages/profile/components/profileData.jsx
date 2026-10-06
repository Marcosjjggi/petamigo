import React from "react";
import { FaShieldDog } from "react-icons/fa6";
import { FaUserAlt } from "react-icons/fa";
import { useAuth } from "@/context/AuthContext.jsx";

function ProfileData({ profile, onEditClick, adoptionCount = 0, reportedCount = 0 }) {
    const { user: currentUser } = useAuth();
    const isOwnProfile = currentUser && currentUser.id === profile.id;

    const displayName = profile.user_type === 'ONG' ? profile.ong_name : profile.display_name;
    const fullName = profile.user_type === 'PESSOA' ? profile.full_name : profile.responsible_name;
    
    // Avatar default caso esteja nulo ou vazio no banco
    const avatarUrl = profile.avatar_url || "https://bpcusshibcfxbzawgtfb.supabase.co/storage/v1/object/public/assets-db/default-avatar.png";
    const bannerUrl = profile.url_banner;

    // Se o banner não existir, renderiza um lindo gradiente com patinhas em CSS moderno
    const bannerStyle = bannerUrl 
        ? { backgroundImage: `url(${bannerUrl})` } 
        : { 
            background: "linear-gradient(135deg, #18191a 0%, var(--green-primary) 100%)",
            position: "relative",
            overflow: "hidden"
          };

    return (
        <div className="profile-data-container">
            <div 
                className="profile-banner" 
                style={bannerStyle}
            >
                {!bannerUrl && (
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        opacity: 0.08,
                        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' width='30' height='30'%3E%3Cpath fill='%23ffffff' d='M25 45c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm50 0c-2.8 0-5 2.2-5 5s2.2 5 5 5 5-2.2 5-5-2.2-5-5-5zm-25 15c-3.9 0-7 3.1-7 7 0 5 4.5 9.5 7 12 2.5-2.5 7-7 7-12 0-3.9-3.1-7-7-7z'/%3E%3C/svg%3E")`,
                        backgroundRepeat: 'repeat'
                    }}></div>
                )}
            </div>
            
            <div className="profile-content">
                <div className="profile-header">
                    <img className="profilepage-picture" src={avatarUrl} alt={`Foto de perfil de ${displayName}`} />
                    
                    <div className="profile-details">
                        <div className="profile-name-badge">
                            <h1 className="profile-name">{displayName}</h1>
                            {profile.user_type === 'ONG' ? (
                                <div className="user-badge ong-badge"><FaShieldDog /><span>ONG</span></div>
                            ) : (
                                <div className="user-badge person-badge"><FaUserAlt /><span>Usuário</span></div>
                            )}
                        </div>

                        {fullName && <h2 className="profile-fullname">{fullName}</h2>}

                        <div className="profile-bio-section">
                            <p className="profile-bio">{profile.bio}</p>
                        </div>
                        
                        <div className="profile-actions">
                            {isOwnProfile ? (
                                <button className="follow-button" onClick={onEditClick}>
                                    Editar Perfil
                                </button>
                            ) : (
                                <>
                                    <button className="message-button">Mensagem</button>
                                    <button className="follow-button">Seguir</button>
                                </>
                            )}
                        </div>
                    </div>

                    <ul className="profile-stats">
                        <li>Pets para Adoção<span>{adoptionCount}</span></li>
                        <li>Pets Reportados<span>{reportedCount}</span></li>
                    </ul>
                </div>
            </div>
        </div>
    );
}
 
export default ProfileData;