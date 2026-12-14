// Mensagens amigáveis para erros do Supabase e foco no campo com problema.

// Traduz erros de duplicidade/validação do banco para português claro.
export function friendlyDbError(rawMessage) {
    const message = String(rawMessage || '').trim();
    if (!message) return '';

    const lower = message.toLowerCase();

    // Mensagens das triggers de validação do banco
    if (/cpf inv[áa]lido/i.test(message)) return 'CPF inválido. Verifique os 11 dígitos informados.';
    if (/cnpj inv[áa]lido/i.test(message)) return 'CNPJ inválido. Confira os 14 dígitos informados.';
    if (/telefone inv[áa]lido/i.test(message)) return 'Telefone inválido. Informe DDD + 9 dígitos.';

    // Restrições únicas de CPF e telefone
    if (lower.includes('uq_user_profiles_cpf_digits') ||
        (lower.includes('cpf') && (lower.includes('duplicate') || lower.includes('unique') || lower.includes('já está')))) {
        return 'Este CPF já está cadastrado em outra conta.';
    }

    if (lower.includes('uq_user_profiles_phone_digits') ||
        lower.includes('uq_ong_profiles_phone_digits') ||
        (lower.includes('phone') && (lower.includes('duplicate') || lower.includes('unique') || lower.includes('já está'))) ||
        (lower.includes('telefone') && (lower.includes('duplicate') || lower.includes('unique') || lower.includes('já está')))) {
        return 'Este telefone já está em uso.';
    }

    if (lower.includes('duplicate key') || lower.includes('unique constraint')) {
        return 'Estes dados já estão cadastrados em outra conta.';
    }

    return message;
}

// Rola até o campo e coloca o foco nele.
export function focusField(fieldName) {
    if (typeof document === 'undefined' || !fieldName) return;

    const element = document.querySelector(`[name="${fieldName}"], #${fieldName}`);
    if (!element) return;

    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
    // Espera a rolagem suave antes de focar, para o navegador não pular a animação.
    window.setTimeout(() => element.focus({ preventScroll: true }), 250);
}
