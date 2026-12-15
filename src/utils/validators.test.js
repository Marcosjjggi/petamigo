import { describe, it, expect } from 'vitest';
import {
    onlyDigits,
    formatCPF,
    validateCPF,
    formatPhone,
    normalizePhoneInput,
    validatePhone,
    buildWhatsAppNumber,
    formatCNPJ,
    validateCNPJ,
} from './validators';

describe('onlyDigits', () => {
    it('remove caracteres não numéricos', () => {
        expect(onlyDigits('123.456.789-00')).toBe('12345678900');
        expect(onlyDigits('(89) 99443-5239')).toBe('89994435239');
        expect(onlyDigits(null)).toBe('');
    });
});

describe('formatCPF e validateCPF', () => {
    it('aplica máscara 000.000.000-00 e trava em no máximo 11 dígitos', () => {
        expect(formatCPF('52998224725')).toBe('529.982.247-25');
        expect(formatCPF('52998224725999999')).toBe('529.982.247-25');
        expect(formatCPF('529982')).toBe('529.982');
    });

    it('aceita CPF válido com ou sem máscara', () => {
        const resMasked = validateCPF('529.982.247-25');
        expect(resMasked.valid).toBe(true);
        expect(resMasked.digits).toBe('52998224725');

        const resRaw = validateCPF('11144477735');
        expect(resRaw.valid).toBe(true);
        expect(resRaw.digits).toBe('11144477735');
    });

    it('rejeita sequências repetidas óbvias', () => {
        const repeated = [
            '000.000.000-00',
            '111.111.111-11',
            '222.222.222-22',
            '999.999.999-99',
        ];
        for (const cpf of repeated) {
            expect(validateCPF(cpf).valid).toBe(false);
        }
    });

    it('rejeita CPF com dígitos verificadores inválidos ou tamanho incorreto', () => {
        expect(validateCPF('529.982.247-26').valid).toBe(false);
        expect(validateCPF('529.982.247-15').valid).toBe(false);
        expect(validateCPF('1234567890').valid).toBe(false);
        expect(validateCPF('123456789012').valid).toBe(false);
        expect(validateCPF('').valid).toBe(false);
    });
});

describe('formatCNPJ e validateCNPJ', () => {
    it('aplica máscara 00.000.000/0000-00 e trava em no máximo 14 dígitos', () => {
        expect(formatCNPJ('11222333000181')).toBe('11.222.333/0001-81');
        expect(formatCNPJ('112223330001819999')).toBe('11.222.333/0001-81');
        expect(formatCNPJ('1122')).toBe('11.22');
    });

    it('aceita CNPJ válido com ou sem máscara', () => {
        const resMasked = validateCNPJ('11.222.333/0001-81');
        expect(resMasked.valid).toBe(true);
        expect(resMasked.digits).toBe('11222333000181');

        const resRaw = validateCNPJ('11222333000181');
        expect(resRaw.valid).toBe(true);
    });

    it('rejeita CNPJ repetido, com dígitos errados ou tamanho incorreto', () => {
        expect(validateCNPJ('11.111.111/1111-11').valid).toBe(false);
        expect(validateCNPJ('11.222.333/0001-82').valid).toBe(false);
        expect(validateCNPJ('1122233300018').valid).toBe(false);
        expect(validateCNPJ('112223330001811').valid).toBe(false);
        expect(validateCNPJ('').valid).toBe(false);
    });
});

describe('formatPhone, normalizePhoneInput e validatePhone', () => {
    it('aplica máscara (00) 00000-0000 e trava em no máximo 11 dígitos', () => {
        expect(formatPhone('89994435239')).toBe('(89) 99443-5239');
        expect(formatPhone('89994435239999999')).toBe('(89) 99443-5239');
        expect(formatPhone('89')).toBe('(89');
        expect(formatPhone('89994')).toBe('(89) 994');
    });

    it('normaliza telefone salvo com DDI 55 para 11 dígitos locais', () => {
        expect(normalizePhoneInput('5589994435239')).toBe('89994435239');
        expect(normalizePhoneInput('89994435239')).toBe('89994435239');
    });

    it('aceita celular brasileiro válido com 11 dígitos e retorna apenas números', () => {
        const res = validatePhone('(89) 99443-5239');
        expect(res.valid).toBe(true);
        expect(res.digits).toBe('89994435239');
    });

    it('rejeita telefones com zeros repetidos, incompletos, sem 9º dígito ou DDD inválido', () => {
        expect(validatePhone('(00) 00000-0000').valid).toBe(false);
        expect(validatePhone('(11) 11111-1111').valid).toBe(false);
        expect(validatePhone('(99) 99999-9999').valid).toBe(false);
        expect(validatePhone('(01) 99999-1234').valid).toBe(false);
        expect(validatePhone('(10) 99999-1234').valid).toBe(false);
        expect(validatePhone('(89) 88443-5239').valid).toBe(false);
        expect(validatePhone('(89) 90000-0000').valid).toBe(false);
        expect(validatePhone('(89) 9944-3523').valid).toBe(false);
        expect(validatePhone('89994435239123').valid).toBe(false);
        expect(validatePhone('').valid).toBe(false);
    });

    it('gera número internacional para WhatsApp corretamente', () => {
        expect(buildWhatsAppNumber('(89) 99443-5239')).toBe('5589994435239');
        expect(buildWhatsAppNumber('5589994435239')).toBe('5589994435239');
        expect(buildWhatsAppNumber('55 55 99999-9999')).toBe('5555999999999');
        expect(buildWhatsAppNumber('')).toBe('');
        expect(buildWhatsAppNumber(null)).toBe('');
    });
});
