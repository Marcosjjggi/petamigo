import React, { useState } from 'react';
import { FaArrowLeft } from "react-icons/fa";
import { RiEyeFill, RiEyeOffFill } from "react-icons/ri";
import { formatCPF, validateCPF } from '@/utils/validators';
import FormAlert from '@/Components/FormAlert';
import { focusField } from '@/utils/formFeedback';

function PersonForm({ nextStep, prevStep, updateFormData, formData }) {
    const [personData, setPersonData] = useState({
        email: formData?.email || '',
        password: formData?.password || '',
        confirm_password: formData?.password || '',
        full_name: formData?.full_name || '',
        display_name: formData?.display_name || '',
        cpf: formatCPF(formData?.cpf || ''),
        birth_date: formData?.birth_date || ''
    });
    const [showPassword, setShowPassword] = useState(false);
    const [cpfError, setCpfError] = useState('');
    const [formError, setFormError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === 'cpf') {
            const maskedCpf = formatCPF(value);
            setPersonData(prevData => ({ ...prevData, cpf: maskedCpf }));
            if (cpfError) {
                const check = validateCPF(maskedCpf);
                setCpfError(check.valid ? '' : check.error);
            }
            return;
        }

        setPersonData(prevData => ({ ...prevData, [name]: value }));
        if (formError) setFormError('');
    };

    const handleCpfBlur = () => {
        if (!personData.cpf) return;
        const check = validateCPF(personData.cpf);
        setCpfError(check.valid ? '' : check.error);
    };

    const handleNext = (e) => {
        e.preventDefault();
        setFormError('');

        if (personData.password !== personData.confirm_password) {
            setFormError("As senhas não coincidem. Confira os dois campos de senha.");
            focusField('confirm_password');
            return;
        }
        if (personData.password.length < 6) {
            setFormError("A senha precisa ter no mínimo 6 caracteres.");
            focusField('password');
            return;
        }

        const cpfCheck = validateCPF(personData.cpf);
        if (!cpfCheck.valid) {
            setCpfError(cpfCheck.error);
            setFormError(cpfCheck.error);
            focusField('cpf');
            return;
        }

        setCpfError('');
        // Salva no estado do cadastro o CPF sanitizado (apenas os 11 dígitos)
        updateFormData({
            ...personData,
            cpf: cpfCheck.digits
        });
        nextStep();
    };

    return (
        <div className="auth-form-container">
            <h1>Sobre Você</h1>
            <p className="form-subtitle">Primeiro, seus dados pessoais e credenciais.</p>
            <form onSubmit={handleNext} className="profile-form">
                <FormAlert message={formError} />
                <input type="text" name="full_name" className="form-input" placeholder="Nome Completo" value={personData.full_name} onChange={handleChange} required />
                <input type="text" name="display_name" className="form-input" placeholder="Nome de Exibição (apelido)" value={personData.display_name} onChange={handleChange} required />
                <input type="email" name="email" className="form-input" placeholder="Seu melhor e-mail" value={personData.email} onChange={handleChange} required />
                
                <div className='input-with-icon-group'>
                    <input 
                        type={showPassword ? "text" : "password"}
                        name="password" 
                        className="form-input" 
                        placeholder="Crie uma senha forte" 
                        value={personData.password}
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
                    value={personData.confirm_password}
                    onChange={handleChange}     
                    required 
                />
                <p className="input-hint">A senha deve ter no mínimo 6 caracteres.</p>
                
                <div className='form-row-group'>
                    <input
                        type="text"
                        name="cpf"
                        inputMode="numeric"
                        maxLength={14}
                        autoComplete="off"
                        className={`form-input ${cpfError ? 'input-error' : ''}`}
                        placeholder="CPF (000.000.000-00)"
                        value={personData.cpf}
                        onChange={handleChange}
                        onBlur={handleCpfBlur}
                        aria-invalid={Boolean(cpfError)}
                        required
                    />
                    <input type="date" name="birth_date" className="form-input" value={personData.birth_date} onChange={handleChange} required />   
                </div>
                {cpfError && <p className="field-error-message" role="alert">{cpfError}</p>}

                <div className="form-navigation">
                    <button type="button" onClick={prevStep} className="prev-button"><FaArrowLeft /></button>
                    <button type="submit" className="next-button">Próximo</button> 
                </div>
            </form>
        </div>
    );
}

export default PersonForm;