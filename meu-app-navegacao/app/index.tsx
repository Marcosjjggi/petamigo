import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const [livro, setLivro] = useState('');
  const router = useRouter();

  const handleNavegar = () => {
    if (!livro.trim()) {
      alert('Por favor, digite o nome de um livro!');
      return;
    }

    router.push({
      pathname: '/details',
      params: { titulo: livro }
    });
  };

  return (
    <View style={styles.container}>
      <Image 
        source={{ uri: 'https://cdn-icons-png.flaticon.com/512/2232/2232688.png' }} 
        style={styles.logo} 
      />

      <Text style={styles.title}>Buscar Livro</Text>

      <Text style={styles.subtitle}>
        Digite o nome do livro para ver os detalhes no acervo.
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Ex: Dom Casmurro"
        value={livro}
        onChangeText={setLivro}
      />

      <TouchableOpacity style={styles.button} onPress={handleNavegar}>
        <Text style={styles.buttonText}>Ver Detalhes</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  logo: {
    width: 100,
    height: 100,
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    width: '100%',
    height: 50,
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    paddingHorizontal: 16,
    backgroundColor: '#FFF',
    marginBottom: 16,
  },
  button: {
    width: '100%',
    height: 50,
    backgroundColor: '#007AFF',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});