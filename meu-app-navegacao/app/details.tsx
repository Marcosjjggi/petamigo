import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';

export default function DetailsScreen() {
  const { titulo } = useLocalSearchParams();
  const router = useRouter();

  return (
    <View style={styles.container}>
      <Image 
        source={{ uri: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=400' }} 
        style={styles.coverImage} 
      />

      <Text style={styles.heading}>Detalhes do Livro</Text>

      <Text style={styles.bookTitle}>
        Título pesquisado: {titulo || 'Nenhum livro informado'}
      </Text>

      <Text style={styles.description}>
        Este livro encontra-se disponível no acervo da biblioteca central para empréstimo imediato.
      </Text>

      <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
        <Text style={styles.backButtonText}>Voltar</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
  },
  coverImage: {
    width: 160,
    height: 220,
    borderRadius: 8,
    marginBottom: 20,
  },
  heading: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  bookTitle: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  backButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#E5E5EA',
  },
  backButtonText: {
    color: '#333',
    fontWeight: '600',
  },
});