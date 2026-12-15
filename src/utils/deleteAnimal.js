import { supabase } from '@/supabaseClient';

// Exclui um animal por completo: fotos no Storage, registros em pet_photos e o animal.
// Retorna { error } apenas quando a exclusão do animal falha (os passos de foto são tolerantes).
export async function deleteAnimalWithPhotos(animalId) {
    // 1. Remove os arquivos físicos das fotos no Storage
    try {
        const { data: files, error: listError } = await supabase.storage
            .from('assets-db')
            .list(`animais/${animalId}`);

        if (listError) {
            console.warn('Aviso ao listar fotos no Storage:', listError.message);
        }

        if (files && files.length > 0) {
            const filePaths = files.map(file => `animais/${animalId}/${file.name}`);
            const { error: removeError } = await supabase.storage.from('assets-db').remove(filePaths);
            if (removeError) {
                console.warn('Aviso ao remover fotos do Storage (continuando):', removeError.message);
            }
        }
    } catch (storageErr) {
        console.warn('Aviso: exceção ao remover fotos do Storage (continuando):', storageErr);
    }

    // 2. Remove os registros das fotos na tabela pet_photos
    try {
        const { error: photoError } = await supabase
            .from('pet_photos')
            .delete()
            .eq('pet_id', animalId);

        if (photoError) {
            console.warn('Aviso: não foi possível deletar fotos do pet (continuando):', photoError.message);
        }
    } catch (photoErr) {
        console.warn('Aviso: exceção ao deletar fotos (continuando):', photoErr);
    }

    // 3. Remove o animal — passo obrigatório
    const { error: animalError } = await supabase
        .from('animals')
        .delete()
        .eq('id', animalId);

    if (animalError) {
        console.error('Erro ao deletar animal:', animalError);
    }

    return { error: animalError || null };
}
