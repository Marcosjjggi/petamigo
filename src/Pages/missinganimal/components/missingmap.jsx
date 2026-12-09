import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css'; // Essencial para o mapa funcionar

// Corrige um problema comum de ícones do Leaflet com o React
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
});

// O componente recebe a lista de animais como uma prop
function MissingMap({ animals }) {
    // Posição inicial do mapa focada em Picos - PI
    const initialPosition = [-7.0772, -41.4670];

    return (
        <div className="missing-map-container">
            <MapContainer center={initialPosition} zoom={13} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    noWrap={true}
                />
                {/* Percorre a lista de animais e cria um marcador para cada um */}
                {animals.map(animal => (
                    // Garante que o animal tenha coordenadas válidas antes de criar o marcador
                    animal.latitude && animal.longitude && (
                        <Marker key={animal.id} position={[animal.latitude, animal.longitude]}>
                            <Popup>
                                <div style={{ textAlign: 'center', minWidth: '150px' }}>
                                    <strong style={{ display: 'block', fontSize: '1rem', marginBottom: '6px' }}>{animal.pet_name}</strong>
                                    {animal.photo_url && (
                                        <img 
                                            src={animal.photo_url} 
                                            alt={animal.pet_name} 
                                            style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px', marginBottom: '8px', display: 'block', marginLeft: 'auto', marginRight: 'auto' }} 
                                        />
                                    )}
                                    <span style={{ display: 'block', fontSize: '0.8rem', color: '#555' }}>
                                        <strong>Espécie:</strong> {animal.species === 'cat' ? 'Gato' : 'Cachorro'}
                                    </span>
                                    <span style={{ display: 'block', fontSize: '0.8rem', color: '#555', marginTop: '2px' }}>
                                        <strong>Último visto:</strong> {animal.last_seen_address}
                                    </span>
                                </div>
                            </Popup>
                        </Marker>
                    )
                ))}
            </MapContainer>
        </div>
    );
}

export default MissingMap;  