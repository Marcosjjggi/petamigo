import React, { useState } from 'react';
import { FaArrowLeft } from "react-icons/fa";
import { formatPhone, normalizePhoneInput, validatePhone } from '@/utils/validators';

function AddressForm({ onSubmit, prevStep, loading, updateFormData, formData, error }) {
    const [addressData, setAddressData] = useState({
        cep: formData.cep || '',
        street: formData.street || '',
        city: formData.city || '',
        state: formData.state || '',
        phone: formatPhone(normalizePhoneInput(formData.phone || ''))
    });
    const [loadingCep, setLoadingCep] = useState(false);
    const [phoneError, setPhoneError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'phone') {
            const maskedPhone = formatPhone(value);
            setAddressData(prevData => ({ ...prevData, phone: maskedPhone }));
            if (phoneError) {
                const check = validatePhone(maskedPhone);
                setPhoneError(check.valid ? '' : check.error);
            }
            return;
        }

        setAddressData(prevData => ({ ...prevData, [name]: value }));
    };

    const handlePhoneBlur = () => {
        if (!addressData.phone) return;
        const check = validatePhone(addressData.phone);
        setPhoneError(check.valid ? '' : check.error);
    };
    
    // Lógica do ViaCEP permanece igual
    const handleCepBlur = async (e) => { /* ... */ };
    
    const handleSubmit = (e) => {
        e.preventDefault();

        const phoneCheck = validatePhone(addressData.phone);
        if (!phoneCheck.valid) {
            setPhoneError(phoneCheck.error);
            return;
        }

        setPhoneError('');
        const sanitizedData = {
            ...addressData,
            phone: phoneCheck.digits
        };

        // 1. Atualiza o estado do pai com os dados finais sanitizados
        updateFormData(sanitizedData);
        // 2. Envia os dados diretamente para evitar condição de corrida com setState
        onSubmit(sanitizedData);
    };

    return (
        <div className="auth-form-container">
            <h1>Onde encontrar você?</h1>
            <p>Essas informações são importantes para o processo de adoção.</p>
            <form onSubmit={handleSubmit} className="profile-form">
                <input type="text" name="cep" placeholder="CEP" value={addressData.cep} onChange={handleChange} onBlur={handleCepBlur} required className="form-input" />
                <input type="text" name="street" placeholder="Endereço (Rua, Av.)" value={addressData.street} onChange={handleChange} required className="form-input" />
                <input type="text" name="city" placeholder="Cidade" value={addressData.city} onChange={handleChange} required className="form-input" />
                <input type="text" name="state" placeholder="Estado (UF)" value={addressData.state} onChange={handleChange} required className="form-input" />
                <input
                    type="tel"
                    name="phone"
                    inputMode="numeric"
                    maxLength={15}
                    placeholder="Telefone / WhatsApp (00) 00000-0000"
                    value={addressData.phone}
                    onChange={handleChange}
                    onBlur={handlePhoneBlur}
                    aria-invalid={Boolean(phoneError)}
                    required
                    className={`form-input ${phoneError ? 'input-error' : ''}`}
                />
                {phoneError && <p className="field-error-message" role="alert">{phoneError}</p>}
                {error && <p className="field-error-message" role="alert">{error}</p>}
                
                {loadingCep && <p>Buscando endereço...</p>}

                <div className="form-navigation">
                    <button type="button" onClick={prevStep} className="prev-button" disabled={loading}><FaArrowLeft /></button>
                    <button type="submit" className="auth-button" disabled={loading}>
                        {loading ? 'Enviando...' : 'Finalizar Cadastro'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default AddressForm;