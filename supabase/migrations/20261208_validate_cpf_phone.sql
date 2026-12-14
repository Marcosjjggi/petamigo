-- ============================================================================
-- Migration: Validação e sanitização de CPF e Telefone brasileiro no Supabase
-- Execute este script no SQL Editor do Supabase Dashboard para garantir que
-- o banco de dados rejeite qualquer dado inválido ou sujo mesmo fora da UI.
-- ============================================================================

-- 1. Função de validação matemática de CPF (11 dígitos, sem sequências iguais e dígitos verificadores)
CREATE OR REPLACE FUNCTION public.is_valid_cpf(cpf_input text)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
    digits text;
    i integer;
    sum_val integer;
    check_digit integer;
BEGIN
    digits := regexp_replace(coalesce(cpf_input, ''), '\D', '', 'g');

    -- Deve ter exatamente 11 dígitos
    IF length(digits) <> 11 THEN
        RETURN false;
    END IF;

    -- Bloqueia todos os dígitos iguais (00000000000, 11111111111, etc.)
    IF digits ~ '^(\d)\1{10}$' THEN
        RETURN false;
    END IF;

    -- Validação do 1º dígito verificador
    sum_val := 0;
    FOR i IN 1..9 LOOP
        sum_val := sum_val + (substring(digits, i, 1)::integer * (11 - i));
    END LOOP;
    check_digit := (sum_val * 10) % 11;
    IF check_digit >= 10 THEN
        check_digit := 0;
    END IF;
    IF check_digit <> substring(digits, 10, 1)::integer THEN
        RETURN false;
    END IF;

    -- Validação do 2º dígito verificador
    sum_val := 0;
    FOR i IN 1..10 LOOP
        sum_val := sum_val + (substring(digits, i, 1)::integer * (12 - i));
    END LOOP;
    check_digit := (sum_val * 10) % 11;
    IF check_digit >= 10 THEN
        check_digit := 0;
    END IF;
    IF check_digit <> substring(digits, 11, 1)::integer THEN
        RETURN false;
    END IF;

    RETURN true;
END;
$$;

-- 2. Função de validação de telefone celular brasileiro (11 dígitos: DDD + 9 + 8 dígitos)
CREATE OR REPLACE FUNCTION public.is_valid_br_phone(phone_input text)
RETURNS boolean
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
    digits text;
BEGIN
    digits := regexp_replace(coalesce(phone_input, ''), '\D', '', 'g');

    -- Deve ter exatamente 11 dígitos (DDD + 9 dígitos)
    IF length(digits) <> 11 THEN
        RETURN false;
    END IF;

    -- Bloqueia todos os dígitos iguais (00000000000, 11111111111, etc.)
    IF digits ~ '^(\d)\1{10}$' THEN
        RETURN false;
    END IF;

    -- DDD brasileiro válido (ambos os dígitos entre 1 e 9)
    IF substring(digits, 1, 2) !~ '^[1-9]{2}$' THEN
        RETURN false;
    END IF;

    -- 9º dígito obrigatório para celular após o DDD
    IF substring(digits, 3, 1) <> '9' THEN
        RETURN false;
    END IF;

    -- Bloqueia sequência 900000000
    IF substring(digits, 4, 8) = '00000000' THEN
        RETURN false;
    END IF;

    RETURN true;
END;
$$;

-- 3. Trigger de sanitização e validação para user_profiles (CPF + Telefone)
CREATE OR REPLACE FUNCTION public.trg_validate_user_profile_docs()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    -- Sanitiza e valida CPF no INSERT ou quando alterado/informado
    IF TG_OP = 'INSERT' OR NEW.cpf IS DISTINCT FROM OLD.cpf THEN
        NEW.cpf := regexp_replace(coalesce(NEW.cpf, ''), '\D', '', 'g');
        IF NOT public.is_valid_cpf(NEW.cpf) THEN
            RAISE EXCEPTION 'CPF inválido. Informe exatamente 11 dígitos válidos.'
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    -- Sanitiza e valida Telefone no INSERT ou quando alterado/informado
    IF TG_OP = 'INSERT' OR NEW.phone IS DISTINCT FROM OLD.phone THEN
        NEW.phone := regexp_replace(coalesce(NEW.phone, ''), '\D', '', 'g');
        IF NOT public.is_valid_br_phone(NEW.phone) THEN
            RAISE EXCEPTION 'Telefone inválido. Informe 11 dígitos no padrão brasileiro (00) 00000-0000.'
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_user_profile_docs ON public.user_profiles;
CREATE TRIGGER validate_user_profile_docs
    BEFORE INSERT OR UPDATE ON public.user_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_validate_user_profile_docs();

-- 4. Trigger de sanitização e validação para ong_profiles (Telefone)
CREATE OR REPLACE FUNCTION public.trg_validate_ong_profile_docs()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' OR NEW.phone IS DISTINCT FROM OLD.phone THEN
        NEW.phone := regexp_replace(coalesce(NEW.phone, ''), '\D', '', 'g');
        IF NOT public.is_valid_br_phone(NEW.phone) THEN
            RAISE EXCEPTION 'Telefone inválido. Informe 11 dígitos no padrão brasileiro (00) 00000-0000.'
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_ong_profile_docs ON public.ong_profiles;
CREATE TRIGGER validate_ong_profile_docs
    BEFORE INSERT OR UPDATE ON public.ong_profiles
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_validate_ong_profile_docs();

-- 5. Trigger de sanitização e validação para missing_animals (contact_phone)
CREATE OR REPLACE FUNCTION public.trg_validate_missing_animal_phone()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    IF TG_OP = 'INSERT' OR NEW.contact_phone IS DISTINCT FROM OLD.contact_phone THEN
        NEW.contact_phone := regexp_replace(coalesce(NEW.contact_phone, ''), '\D', '', 'g');
        IF NOT public.is_valid_br_phone(NEW.contact_phone) THEN
            RAISE EXCEPTION 'Telefone de contato inválido. Informe 11 dígitos no padrão brasileiro (00) 00000-0000.'
                USING ERRCODE = 'check_violation';
        END IF;
    END IF;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS validate_missing_animal_phone ON public.missing_animals;
CREATE TRIGGER validate_missing_animal_phone
    BEFORE INSERT OR UPDATE ON public.missing_animals
    FOR EACH ROW
    EXECUTE FUNCTION public.trg_validate_missing_animal_phone();

-- 6. Unicidade de CPF e telefone (impede cadastro duplicado)
-- Os índices usam expressão com regexp_replace para comparar apenas os dígitos,
-- mesmo que exista algum registro antigo salvo com máscara.
-- Se a criação do índice falhar por duplicidade, localize os registros com:
--   SELECT cpf, count(*) FROM public.user_profiles
--     WHERE coalesce(cpf, '') <> '' GROUP BY cpf HAVING count(*) > 1;
--   SELECT phone, count(*) FROM public.user_profiles
--     WHERE coalesce(phone, '') <> '' GROUP BY phone HAVING count(*) > 1;
--   SELECT phone, count(*) FROM public.ong_profiles
--     WHERE coalesce(phone, '') <> '' GROUP BY phone HAVING count(*) > 1;
-- Corrija os duplicados e rode este script de novo.

CREATE UNIQUE INDEX IF NOT EXISTS uq_user_profiles_cpf_digits
    ON public.user_profiles ((regexp_replace(coalesce(cpf, ''), '\D', '', 'g')))
    WHERE coalesce(cpf, '') <> '';

CREATE UNIQUE INDEX IF NOT EXISTS uq_user_profiles_phone_digits
    ON public.user_profiles ((regexp_replace(coalesce(phone, ''), '\D', '', 'g')))
    WHERE coalesce(phone, '') <> '';

CREATE UNIQUE INDEX IF NOT EXISTS uq_ong_profiles_phone_digits
    ON public.ong_profiles ((regexp_replace(coalesce(phone, ''), '\D', '', 'g')))
    WHERE coalesce(phone, '') <> '';
