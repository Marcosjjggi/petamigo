import React, { useState } from 'react';
import { FaArrowLeft } from "react-icons/fa";
import { RiEyeFill, RiEyeOffFill } from "react-icons/ri";
import { formatCNPJ, validateCNPJ } from '@/utils/validators';
import FormAlert from '@/Components/FormAlert';
import { focusField } from '@/utils/formFeedback';

function OngForm({ nextStep, prevStep, updateFormData }) {
    const [ongData, setOngData] = useState({
        email: '',
        password: '',
        confirm_password: '',
        ong_name: '',
        cnpj: '',
        responsible_name: ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [cnpjError, setCnpjError] = useState('');
    const [formError, setFormError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'cnpj') {
            const maskedCnpj = formatCNPJ(value);
            setOngData(prevData => ({ ...prevData, cnpj: maskedCnpj }));
            if (cnpjError) {
                const check = validateCNPJ(maskedCnpj);
                setCnpjError(check.valid ? '' : check.error);
            }
            return;
        }

        setOngData(prevData => ({ ...prevData, [name]: value }));
        if (formError) setFormError('');
    };

    const handleCnpjBlur = () => {
        if (!ongData.cnpj) return;
        const check = validateCNPJ(ongData.cnpj);
        setCnpjError(check.valid ? '' : check.error);
    };

    const handleNext = (e) => {
        e.preventDefault();
        setFormError('');

        const cnpjCheck = validateCNPJ(ongData.cnpj);
        if (!cnpjCheck.valid) {
            setCnpjError(cnpjCheck.error);
            setFormError(cnpjCheck.error);
            focusField('cnpj');
            return;
        }
        setCnpjError('');

        if (ongData.password !== ongData.confirm_password) {
            setFormError("As senhas não coincidem. Confira os dois campos de senha.");
            focusField('confirm_password');
            return;
        }
        if (ongData.password.length < 6) {
            setFormError("A senha precisa ter no mínimo 6 caracteres.");
            focusField('password');
            return;
        }
        updateFormData({ ...ongData, cnpj: cnpjCheck.digits });
        nextStep();
    };

    return (
        <div className="auth-form-container">
            <h1>Sobre sua ONG</h1>
            <p className="form-subtitle">Crie as credenciais e as informações da sua organização.</p>
            <form onSubmit={handleNext} className="profile-form">
                <FormAlert message={formError} />
                <input type="text" name="ong_name" placeholder="Nome da ONG" onChange={handleChange} className="form-input" required />
                <input type="text" name="responsible_name" placeholder="Nome do Responsável" onChange={handleChange} className="form-input" required />
                <input
                    type="text"
                    name="cnpj"
                    inputMode="numeric"
                    maxLength={18}
                    placeholder="CNPJ (00.000.000/0000-00)"
                    value={ongData.cnpj}
                    onChange={handleChange}
                    onBlur={handleCnpjBlur}
                    aria-invalid={Boolean(cnpjError)}
                    className={`form-input ${cnpjError ? 'input-error' : ''}`}
                    required
                />
                {cnpjError && <p className="field-error-message" role="alert">{cnpjError}</p>}
                <input type="email" name="email" placeholder="E-mail da ONG" onChange={handleChange} className="form-input" required />
                
                <div className='input-with-icon-group'>
                    <input 
                        type={showPassword ? "text" : "password"}
                        name="password" 
                        className="form-input" 
                        placeholder="Crie uma senha forte" 
                        onChange={handleChange} 
                        required 
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="input-icon-button">
                        {showPassword ? <RiEyeOffFill /> : <RiEyeFill />}
                    </button>
                </div>

                <input 
                    type={showPassword ? "text" : "password"}
                    name="confirm_password"
                    className="form-input" 
                    placeholder="Confirme sua senha" 
                    onChange={handleChange}     
                    required 
                />
                <p className="input-hint">A senha deve ter no mínimo 6 caracteres.</p>
                
                <div className="form-navigation">
                    <button type="button" onClick={prevStep} className="prev-button"><FaArrowLeft /></button>
                    <button type="submit" className="next-button">Próximo</button>
                </div>
            </form>
        </div>
    );
}

export default OngForm;