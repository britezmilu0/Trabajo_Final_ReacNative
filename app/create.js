// app/create.js
import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  Button, 
  StyleSheet, 
  Image, 
  ScrollView, 
  Alert 
} from 'react-native';
import { Stack, router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { useNotes } from '../context/notesContext';

export default function CreateScreen() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUri, setImageUri] = useState(null);
  const { createNote } = useNotes(); // Obtener la función de creación del contexto

  /**
   * Abre la cámara o la galería para seleccionar una imagen.
   * @param {boolean} useCamera - true para usar la cámara, false para la galería.
   */
  const handlePickImage = async (useCamera) => {
    let result;
    const options = {
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1, // Calidad de la imagen
    };

    if (useCamera) {
      // 1. Pedir permiso de la cámara
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso requerido', 'Necesitamos permiso de la cámara para tomar fotos.');
        return;
      }
      // 2. Lanzar la cámara
      result = await ImagePicker.launchCameraAsync(options);
    } else {
      // 1. Pedir permiso de la galería
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permiso requerido', 'Necesitamos permiso para acceder a la galería.');
        return;
      }
      // 2. Lanzar la galería
      result = await ImagePicker.launchImageLibraryAsync(options);
    }

    // Si el usuario no canceló la acción, guarda la URI de la imagen
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  /**
   * Valida y guarda la nota.
   */
  const handleSave = () => {
    // Requisito: Título e Imagen son obligatorios
    if (!title.trim() || !imageUri) {
      Alert.alert('Faltan datos', 'El Título y la Imagen son obligatorios.');
      return;
    }

    // Llama a la función del contexto para crear la nota y guardarla en AsyncStorage
    createNote(title.trim(), description.trim(), imageUri);
    
    // Requisito: Redirigir al usuario a la lista principal.
    router.replace('/'); 
  };

  return (
    <ScrollView style={styles.container}>
      {/* El Stack.Screen ya se configuró en _layout.js, pero lo dejamos por si acaso */}
      <Stack.Screen options={{ title: 'Nueva Nota Fotográfica' }} />

      <TextInput
        style={styles.input}
        placeholder="Título de la Nota (Obligatorio)"
        value={title}
        onChangeText={setTitle}
      />
      
      <TextInput
        style={[styles.input, styles.textArea]}
        placeholder="Descripción (Opcional)"
        value={description}
        onChangeText={setDescription}
        multiline
      />

      {/* Vista previa de la imagen o placeholder */}
      {imageUri ? (
        <Image source={{ uri: imageUri }} style={styles.imagePreview} />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderText}>Presiona un botón para añadir una foto</Text>
        </View>
      )}

      {/* Botones para Capturar/Seleccionar Imagen */}
      <View style={styles.buttonContainer}>
        <Button 
          title="📸 Abrir Cámara" 
          onPress={() => handlePickImage(true)} 
          color="#1e90ff"
        />
        <Button 
          title="🖼️ Seleccionar de Galería" 
          onPress={() => handlePickImage(false)} 
          color="#3cb371"
        />
      </View>
      
      <View style={{ marginTop: 30 }}>
        <Button 
          title="GUARDAR NOTA" 
          onPress={handleSave} 
          // Deshabilitar si no hay título o imagen
          disabled={!title.trim() || !imageUri} 
          color="#007bff" 
        />
      </View>
      
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#f9f9f9' },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    padding: 12,
    marginBottom: 15,
    borderRadius: 8,
    backgroundColor: 'white',
    fontSize: 16,
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  imagePreview: { 
    width: '100%', 
    height: 250, 
    borderRadius: 8, 
    marginBottom: 20,
    backgroundColor: '#eee'
  },
  placeholder: {
    width: '100%',
    height: 250,
    backgroundColor: '#e6e6e6',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#aaa'
  },
  placeholderText: {
    color: '#666',
    fontSize: 16,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
});