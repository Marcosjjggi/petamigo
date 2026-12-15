/**
 * Utilitários de formatação (máscara) e validação de documentos e telefones brasileiros.
 */

/**
 * Remove todos os caracteres que não são dígitos numéricos.
 * @param {string} value
 * @returns {string}
 */
export function onlyDigits(value) {
    return String(value ?? '').replace(/\D/g, '');
}

/**
 * Aplica máscara de CPF no padrão 000.000.000-00 e limita a no máximo 11 dígitos.
 * @param {string} value
 * @returns {string}
 */
export function formatCPF(value) {
    const digits = onlyDigits(value).slice(0, 11);

    if (digits.length <= 3) return digits;
    if (digits.length <= 6) return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9) return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;

    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
}

/**
 * Valida CPF com verificação de quantidade exata (11 dígitos),
 * bloqueio de sequências repetidas e cálculo dos dois dígitos verificadores.
 * @param {string} value
 * @returns {{ valid: boolean, digits: string, error: string }}
 */
export function validateCPF(value) {
    const digits = onlyDigits(value);

    if (!digits) {
        return { valid: false, digits: '', error: 'Informe o CPF.' };
    }

    if (digits.length !== 11) {
        return { valid: false, digits, error: 'O CPF deve conter exatamente 11 dígitos.' };
    }

    // Bloqueia sequências inválidas óbvias (00000000000, 11111111111, etc.)
    if (/^(\d)\1{10}$/.test(digits)) {
        return { valid: false, digits, error: 'CPF inválido. Não use todos os dígitos iguais.' };
    }

    // Validação matemática do 1º dígito verificador
    let sum = 0;
    for (let i = 0; i < 9; i++) {
        sum += Number(digits[i]) * (10 - i);
    }
    let firstDigit = (sum * 10) % 11;
    if (firstDigit === 10 || firstDigit === 11) firstDigit = 0;

    if (firstDigit !== Number(digits[9])) {
        return { valid: false, digits, error: 'CPF inválido. Verifique os números digitados.' };
    }

    // Validação matemática do 2º dígito verificador
    sum = 0;
    for (let i = 0; i < 10; i++) {
        sum += Number(digits[i]) * (11 - i);
    }
    let secondDigit = (sum * 10) % 11;
    if (secondDigit === 10 || secondDigit === 11) secondDigit = 0;

    if (secondDigit !== Number(digits[10])) {
        return { valid: false, digits, error: 'CPF inválido. Verifique os números digitados.' };
    }

    return { valid: true, digits, error: '' };
}

/**
 * Normaliza telefones carregados do banco (remove prefixo DDI 55 caso exista)
 * para exibição no formulário com até 11 dígitos locais.
 * @param {string} value
 * @returns {string}
 */
export function normalizePhoneInput(value) {
    const digits = onlyDigits(value);
    if (digits.length === 13 && digits.startsWith('55')) {
        return digits.slice(2);
    }
    return digits.slice(0, 11);
}

/**
 * Aplica máscara brasileira de celular (00) 00000-0000 e limita a no máximo 11 dígitos.
 * @param {string} value
 * @returns {string}
 */
export function formatPhone(value) {
    const digits = onlyDigits(value).slice(0, 11);

    if (digits.length === 0) return '';
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;

    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

/**
 * Valida telefone brasileiro no padrão (00) 00000-0000:
 * exatamente 11 dígitos, DDD válido (sem zeros), 9º dígito obrigatório e sem dígitos repetidos.
 * @param {string} value
 * @returns {{ valid: boolean, digits: string, error: string }}
 */
export function validatePhone(value) {
    const digits = onlyDigits(value);

    if (!digits) {
        return { valid: false, digits: '', error: 'Informe o telefone com DDD.' };
    }

    if (digits.length !== 11) {
        return {
            valid: false,
            digits,
            error: 'O telefone deve conter 11 dígitos (DDD + número) no padrão (00) 00000-0000.',
        };
    }

    if (/^(\d)\1{10}$/.test(digits)) {
        return {
            valid: false,
            digits,
            error: 'Telefone inválido. Não use todos os dígitos iguais.',
        };
    }

    const ddd = digits.slice(0, 2);
    if (!/^[1-9]{2}$/.test(ddd)) {
        return {
            valid: false,
            digits,
            error: 'DDD inválido. Informe um DDD brasileiro válido (ex.: 11, 89).',
        };
    }

    if (digits[2] !== '9') {
        return {
            valid: false,
            digits,
            error: 'O número de celular deve começar com 9 após o DDD (ex.: (89) 99999-9999).',
        };
    }

    if (digits.slice(3) === '00000000') {
        return {
            valid: false,
            digits,
            error: 'Telefone inválido. Informe um número de celular real.',
        };
    }

    return { valid: true, digits, error: '' };
}

/**
 * Garante o formato internacional com DDI 55 para links wa.me.
 * @param {string} value
 * @returns {string}
 */
export function buildWhatsAppNumber(value) {
    const digits = onlyDigits(value);
    if (!digits) return '';
    // Já tem DDI 55 (ex.: 5589994435239): não duplica
    if (digits.startsWith('55') && digits.length >= 12) return digits;
    // Número local (DDD + número): adiciona o DDI 55
    return `55${digits}`;
}

/**
 * Aplica máscara de CNPJ no padrão 00.000.000/0000-00 e limita a no máximo 14 dígitos.
 * @param {string} value
 * @returns {string}
 */
export function formatCNPJ(value) {
    const digits = onlyDigits(value).slice(0, 14);

    if (digits.length <= 2) return digits;
    if (digits.length <= 5) return `${digits.slice(0, 2)}.${digits.slice(2)}`;
    if (digits.length <= 8) return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5)}`;
    if (digits.length <= 12) {
        return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8)}`;
    }

    return `${digits.slice(0, 2)}.${digits.slice(2, 5)}.${digits.slice(5, 8)}/${digits.slice(8, 12)}-${digits.slice(12)}`;
}

/**
 * Valida CNPJ com verificação de 14 dígitos, bloqueio de sequências repetidas
 * e cálculo matemático dos dois dígitos verificadores.
 * @param {string} value
 * @returns {{ valid: boolean, digits: string, error: string }}
 */
export function validateCNPJ(value) {
    const digits = onlyDigits(value);

    if (!digits) {
        return { valid: false, digits: '', error: 'Informe o CNPJ da ONG.' };
    }

    if (digits.length !== 14) {
        return { valid: false, digits, error: 'O CNPJ deve conter exatamente 14 dígitos.' };
    }

    if (/^(\d)\1{13}$/.test(digits)) {
        return { valid: false, digits, error: 'CNPJ inválido. Não use todos os dígitos iguais.' };
    }

    const calcDigit = (baseDigits, weights) => {
        const sum = weights.reduce((acc, weight, idx) => acc + Number(baseDigits[idx]) * weight, 0);
        const remainder = sum % 11;
        return remainder < 2 ? 0 : 11 - remainder;
    };

    const firstWeights = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const firstCheck = calcDigit(digits, firstWeights);
    if (firstCheck !== Number(digits[12])) {
        return { valid: false, digits, error: 'CNPJ inválido. Verifique os números digitados.' };
    }

    const secondWeights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    const secondCheck = calcDigit(digits, secondWeights);
    if (secondCheck !== Number(digits[13])) {
        return { valid: false, digits, error: 'CNPJ inválido. Verifique os números digitados.' };
    }

    return { valid: true, digits, error: '' };
}

