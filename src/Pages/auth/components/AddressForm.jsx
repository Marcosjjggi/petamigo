import React, { useState } from 'react';
import { FaArrowLeft } from "react-icons/fa";
import { formatPhone, normalizePhoneInput, validatePhone } from '@/utils/validators';
import FormAlert from '@/Components/FormAlert';
import { focusField } from '@/utils/formFeedback';

function AddressForm({ onSubmit, prevStep, loading, updateFormData, formData, error }) {
    const [addressData, setAddressData] = useState({
        cep: formData.cep || '',
        street: formData.street || '',
        neighborhood: formData.neighborhood || '',
        city: formData.city || '',
        state: formData.state || '',
        phone: formatPhone(normalizePhoneInput(formData.phone || ''))
    });
    const [loadingCep, setLoadingCep] = useState(false);
    const [cepError, setCepError] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const [formError, setFormError] = useState('');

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

        if (name === 'cep') {
            const cepDigits = value.replace(/\D/g, '').slice(0, 8);
            const maskedCep = cepDigits.length > 5 ? `${cepDigits.slice(0, 5)}-${cepDigits.slice(5)}` : cepDigits;
            setAddressData(prevData => ({ ...prevData, cep: maskedCep }));
            if (cepError) setCepError('');
            return;
        }

        setAddressData(prevData => ({ ...prevData, [name]: value }));
    };

    const handlePhoneBlur = () => {
        if (!addressData.phone) return;
        const check = validatePhone(addressData.phone);
        setPhoneError(check.valid ? '' : check.error);
    };

    // Busca o endereço no ViaCEP ao sair do campo CEP
    const handleCepBlur = async (e) => {
        const cepDigits = String(e.target.value ?? addressData.cep).replace(/\D/g, '');
        if (cepDigits.length !== 8) {
            if (cepDigits.length > 0) setCepError('O CEP deve conter 8 dígitos.');
            return;
        }

        setLoadingCep(true);
        setCepError('');

        try {
            const response = await fetch(`https://viacep.com.br/ws/${cepDigits}/json/`);
            if (!response.ok) throw new Error('Falha na consulta do CEP.');

            const data = await response.json();
            if (data.erro) {
                setCepError('CEP não encontrado. Confira o número digitado.');
                return;
            }

            setAddressData(prevData => ({
                ...prevData,
                cep: data.cep || prevData.cep,
                street: data.logradouro || prevData.street,
                neighborhood: data.bairro || prevData.neighborhood,
                city: data.localidade || prevData.city,
                state: data.uf || prevData.state
            }));
        } catch (err) {
            console.error('Erro ao buscar CEP:', err);
            setCepError('Não foi possível buscar o CEP agora. Preencha o endereço manualmente.');
        } finally {
            setLoadingCep(false);
        }
    };
    
    const handleSubmit = (e) => {
        e.preventDefault();
        setFormError('');

        const cepDigits = String(addressData.cep || '').replace(/\D/g, '');
        if (cepDigits.length !== 8) {
            const message = 'CEP inválido. Informe os 8 dígitos do CEP.';
            setCepError(message);
            setFormError(message);
            focusField('cep');
            return;
        }

        const phoneCheck = validatePhone(addressData.phone);
        if (!phoneCheck.valid) {
            setPhoneError(phoneCheck.error);
            setFormError(phoneCheck.error);
            focusField('phone');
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
                <FormAlert message={formError || error} />
                <input
                    type="text"
                    name="cep"
                    inputMode="numeric"
                    maxLength={9}
                    placeholder="CEP"
                    value={addressData.cep}
                    onChange={handleChange}
                    onBlur={handleCepBlur}
                    aria-invalid={Boolean(cepError)}
                    required
                    className={`form-input ${cepError ? 'input-error' : ''}`}
                />
                {cepError && <p className="field-error-message" role="alert">{cepError}</p>}
                <input type="text" name="street" placeholder="Endereço (Rua, Av.)" value={addressData.street} onChange={handleChange} required className="form-input" />
                <input type="text" name="neighborhood" placeholder="Bairro" value={addressData.neighborhood} onChange={handleChange} className="form-input" />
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