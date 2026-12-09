import { Stack } from 'expo-router';

export default function Layout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Busca de Livros' }} />
      <Stack.Screen name="details" options={{ title: 'Detalhes do Livro' }} />
    </Stack>
  );
}