import React, { useState } from 'react';
import { supabase } from '../../../supabaseClient';
import { useAuth } from '@/context/AuthContext';
import { v4 as uuidv4 } from 'uuid';
import { FaUpload } from 'react-icons/fa';
import { formatPhone, validatePhone } from '@/utils/validators';
import { focusField } from '@/utils/formFeedback';
import FormAlert from '@/Components/FormAlert';

function MissingReportModal({ onClose, onSuccess }) {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        pet_name: '',
        species: 'dog',
        breed: '',
        size: 'medium',
        description: '',
        last_seen_address: '',
        last_seen_date: new Date().toISOString().split('T')[0],
        contact_phone: '',
        reward: '',
        latitude: null,
        longitude: null,
    });
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [phoneError, setPhoneError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'contact_phone') {
            const maskedPhone = formatPhone(value);
            setFormData(prev => ({ ...prev, contact_phone: maskedPhone }));
            if (phoneError) {
                const check = validatePhone(maskedPhone);
                setPhoneError(check.valid ? '' : check.error);
            }
            return;
        }

        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handlePhoneBlur = () => {
        if (!formData.contact_phone) return;
        const check = validatePhone(formData.contact_phone);
        setPhoneError(check.valid ? '' : check.error);
    };

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            if (previewUrl) {
                URL.revokeObjectURL(previewUrl); // Limpa o preview anterior
            }
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    // Geração do cartaz em PDF: ainda não implementada.
    const generateAndDownloadPdf = async () => {};

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!user) { setError("Você precisa estar logado para reportar."); return; }
        if (!selectedFile) { setError("Por favor, adicione uma foto do animal."); return; }

        const phoneCheck = validatePhone(formData.contact_phone);
        if (!phoneCheck.valid) {
            setPhoneError(phoneCheck.error);
            setError(phoneCheck.error);
            focusField('contact_phone');
            return;
        }
        
        setPhoneError('');
        setLoading(true);
        setError('');

        try {
            // --- PASSO 1: GEOCODIFICAÇÃO DO ENDEREÇO ---
            let coords = { latitude: null, longitude: null };
            if (formData.last_seen_address) {
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(formData.last_seen_address)}`);
                const geoData = await response.json();
                if (geoData && geoData.length > 0) {
                    coords.latitude = parseFloat(geoData[0].lat);
                    coords.longitude = parseFloat(geoData[0].lon);
                } else {
                    console.warn("Não foi possível encontrar coordenadas para o endereço fornecido.");
                }
            }

            // --- PASSO 2: UPLOAD DA FOTO ---
            const fileExtension = selectedFile.name.split('.').pop();
            const filePath = `missing/${user.id}/${uuidv4()}.${fileExtension}`;
            const { error: uploadError } = await supabase.storage.from('assets-db').upload(filePath, selectedFile);
            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('assets-db').getPublicUrl(filePath);
            if (!publicUrl) throw new Error('Não foi possível obter o link da foto enviada.');

            // --- PASSO 3: INSERIR NO BANCO (telefone sanitizado, apenas dígitos) ---
            const reportData = { 
                ...formData, 
                contact_phone: phoneCheck.digits,
                reporter_id: user.id, 
                photo_url: publicUrl,
                latitude: coords.latitude, // Salva a latitude encontrada
                longitude: coords.longitude // Salva a longitude encontrada
            };
            
            const { data: newReport, error: insertError } = await supabase.from('missing_animals').insert(reportData).select().single();
            if (insertError) throw insertError;
            
            // --- PASSO 4: GERAR E BAIXAR O PDF ---
            await generateAndDownloadPdf(newReport, publicUrl);

            onSuccess();
            onClose();

        } catch (err) {
            console.error(err);
            setError(err.message || "Erro ao reportar animal.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <button className="close-button" onClick={onClose}>&times;</button>
                <h2 className="notranslate" translate="no">Reportar Pet Perdido</h2>
                <form onSubmit={handleSubmit} className="missing-report-form">
                    <FormAlert message={error} />
                    <div className="form-column">
                        <label htmlFor="pet_name" className="notranslate" translate="no">Nome do Pet *</label>
                        <input id="pet_name" name="pet_name" value={formData.pet_name} onChange={handleChange} required className="notranslate" translate="no" />

                        <label htmlFor="species" className="notranslate" translate="no">Espécie *</label>
                        <select id="species" name="species" value={formData.species} onChange={handleChange} required className="notranslate" translate="no">
                            <option value="dog">Cachorro</option>
                            <option value="cat">Gato</option>
                            <option value="other">Outro</option>
                        </select>
                        
                        <label htmlFor="breed" className="notranslate" translate="no">Raça</label>
                        <input id="breed" name="breed" value={formData.breed} onChange={handleChange} className="notranslate" translate="no" />

                        <label htmlFor="size" className="notranslate" translate="no">Porte</label>
                        <select id="size" name="size" value={formData.size} onChange={handleChange} className="notranslate" translate="no">
                             <option value="small">Pequeno</option>
                             <option value="medium">Médio</option>
                             <option value="large">Grande</option>
                        </select>

                        <label htmlFor="description" className="notranslate" translate="no">Descrição</label>
                        <textarea id="description" name="description" value={formData.description} onChange={handleChange} placeholder="Cores, características marcantes, coleira..." className="notranslate" translate="no"></textarea>
                    </div>

                    <div className="form-column">
                        <label htmlFor="photo" className="notranslate" translate="no">Foto do Animal *</label>
                        <label htmlFor="photo" className="file-input-label-styled notranslate" translate="no">
                            <FaUpload />
                            <span>{selectedFile ? selectedFile.name : 'Escolha uma foto'}</span>
                        </label>
                        <input id="photo" type="file" onChange={handleFileChange} required accept="image/*" className="file-input-hidden" />
                        {previewUrl && <img src={previewUrl} alt="Preview" className="photo-preview" />}

                        <label htmlFor="last_seen_address" className="notranslate" translate="no">Última vez visto em (Endereço) *</label>
                        <input id="last_seen_address" name="last_seen_address" value={formData.last_seen_address} onChange={handleChange} required className="notranslate" translate="no" />

                        <label htmlFor="last_seen_date" className="notranslate" translate="no">Data do Desaparecimento *</label>
                        <input id="last_seen_date" type="date" name="last_seen_date" value={formData.last_seen_date} onChange={handleChange} required className="notranslate" translate="no" />

                        <label htmlFor="contact_phone" className="notranslate" translate="no">Telefone para Contato *</label>
                        <input
                            id="contact_phone"
                            name="contact_phone"
                            type="tel"
                            inputMode="numeric"
                            maxLength={15}
                            placeholder="(00) 00000-0000"
                            value={formData.contact_phone}
                            onChange={handleChange}
                            onBlur={handlePhoneBlur}
                            aria-invalid={Boolean(phoneError)}
                            required
                            className="notranslate"
                            translate="no"
                        />
                        {phoneError && <p className="error-message" role="alert">{phoneError}</p>}

                        <label htmlFor="reward" className="notranslate" translate="no">Recompensa (Opcional)</label>
                        <input id="reward" name="reward" value={formData.reward} onChange={handleChange} placeholder="Ex: R$ 100,00" className="notranslate" translate="no" />
                    </div>

                    <button type="submit" className="submit-report-button notranslate" translate="no" disabled={loading}>
                        {loading ? 'Enviando...' : 'Reportar e Gerar Cartaz'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default MissingReportModal;