// app/note/[id].js
import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  Image, 
  TextInput, 
  Button, 
  StyleSheet, 
  ScrollView, 
  Alert, 
  TouchableOpacity 
} from 'react-native';
import { useLocalSearchParams, Stack, router } from 'expo-router';
import { useNotes } from '../../context/notesContext';
import * as ImagePicker from 'expo-image-picker';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams(); // Obtiene el 'id' de la URL (e.g., /note/123)
  const { getNoteById, updateNote, deleteNote } = useNotes();
  
  // Obtener la nota inicial
  const initialNote = getNoteById(id);

  // Estados para manejar el modo de edición y los datos temporales
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(initialNote?.title || '');
  const [description, setDescription] = useState(initialNote?.description || '');
  const [imageUri, setImageUri] = useState(initialNote?.imageUri || null);

  // Efecto para redirigir si la nota no se encuentra (ej. si fue eliminada)
  useEffect(() => {
    if (!initialNote) {
      Alert.alert('Error', 'La nota no existe o fue eliminada.');
      router.replace('/'); 
    }
  }, [initialNote]);

  if (!initialNote) {
    // Retorna algo nulo mientras redirige
    return <View />;
  }

  // =================================================================
  // LÓGICA DE IMAGEN (Para la opción extra de reemplazar la foto)
  // =================================================================
  const handlePickImage = async (useCamera) => {
    let result;
    const options = { mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, quality: 1 };
    
    if (useCamera) {
        await ImagePicker.requestCameraPermissionsAsync();
        result = await ImagePicker.launchCameraAsync(options);
    } else {
        await ImagePicker.requestMediaLibraryPermissionsAsync();
        result = await ImagePicker.launchImageLibraryAsync(options);
    }
    
    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  // =================================================================
  // 3. ACTUALIZAR (Update)
  // =================================================================
  const handleUpdate = () => {
    if (!title.trim() || !imageUri) {
        Alert.alert('Error', 'El título y la imagen no pueden estar vacíos.');
        return;
    }
    
    // Llama a la función del contexto que actualiza la nota y la guarda en AsyncStorage
    updateNote(id, title.trim(), description.trim(), imageUri);
    
    setIsEditing(false); // Sale del modo de edición
    Alert.alert('Éxito', 'Nota actualizada correctamente.');
  };

  // =================================================================
  // 4. ELIMINAR (Delete)
  // =================================================================
  const handleDelete = () => {
    // Muestra una alerta de confirmación antes de eliminar (Requisito)
    Alert.alert(
      "Confirmar Eliminación",
      "¿Estás seguro de que quieres eliminar esta nota?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Eliminar",
          onPress: () => {
            deleteNote(id); // Llama a la función del contexto
            router.replace('/'); // Redirige a la lista principal (Requisito)
          },
          style: "destructive"
        },
      ]
    );
  };
  
  // =================================================================
  // RENDERIZADO CONDICIONAL
  // =================================================================
  
  const renderContent = () => {
    if (isEditing) {
      // Vista de Edición (UPDATE)
      return (
        <ScrollView style={styles.editContainer}>
          <Text style={styles.label}>Título:</Text>
          <TextInput
            style={styles.input}
            value={title}
            onChangeText={setTitle}
          />
          <Text style={styles.label}>Descripción:</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            multiline
          />
          <Text style={styles.label}>Imagen Actual:</Text>
          <Image source={{ uri: imageUri }} style={styles.image} />
          
          <View style={styles.buttonContainer}>
            <Button title="Cambiar Foto (Cámara)" onPress={() => handlePickImage(true)} />
            <Button title="Cambiar Foto (Galería)" onPress={() => handlePickImage(false)} />
          </View>

          <View style={{ marginTop: 30 }}>
            <Button title="GUARDAR CAMBIOS" onPress={handleUpdate} color="green" />
            <TouchableOpacity 
              style={styles.cancelButton} 
              onPress={() => {
                // Restaurar el estado inicial y salir del modo de edición
                setTitle(initialNote.title);
                setDescription(initialNote.description);
                setImageUri(initialNote.imageUri);
                setIsEditing(false);
              }}>
              <Text style={styles.cancelText}>Cancelar Edición</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      );
    }

    // Vista de Detalle (READ)
    return (
      <ScrollView style={styles.detailContainer}>
        <Image source={{ uri: initialNote.imageUri }} style={styles.image} />
        
        <View style={styles.metaData}>
            <Text style={styles.detailTitle}>{initialNote.title}</Text>
            <Text style={styles.detailDate}>
              Última Modificación: {new Date(initialNote.date).toLocaleString()}
            </Text>
        </View>
        
        <Text style={styles.detailDescription}>
          {initialNote.description || 'Sin descripción detallada.'}
        </Text>
        
        <View style={styles.actionButtons}>
          <TouchableOpacity style={[styles.actionButton, styles.editButton]} onPress={() => setIsEditing(true)}>
            <Text style={styles.actionText}>✏️ Editar</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={[styles.actionButton, styles.deleteButton]} onPress={handleDelete}>
            <Text style={styles.actionText}>🗑️ Eliminar</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  };

  return (
    <View style={styles.container}>
      {/* Configura el título dinámico del encabezado */}
      <Stack.Screen options={{ title: isEditing ? 'Editar Nota' : initialNote.title }} />
      {renderContent()}
    </View>
  );
}

// ... Estilos
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  detailContainer: { padding: 20 },
  editContainer: { padding: 20 },
  image: { width: '100%', height: 300, borderRadius: 10, marginBottom: 15, backgroundColor: '#eee' },
  metaData: { marginBottom: 15, borderBottomWidth: 1, borderBottomColor: '#eee', paddingBottom: 10 },
  detailTitle: { fontSize: 26, fontWeight: 'bold', color: '#333' },
  detailDate: { fontSize: 12, color: 'gray', marginTop: 5 },
  detailDescription: { fontSize: 16, lineHeight: 24, marginBottom: 30, color: '#555' },
  
  // Estilos de Edición
  label: { fontSize: 14, fontWeight: 'bold', marginTop: 10, marginBottom: 5, color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginBottom: 15,
    borderRadius: 8,
    fontSize: 16,
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    gap: 10,
  },
  cancelButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  cancelText: {
    color: '#888',
    fontSize: 16,
    textDecorationLine: 'underline',
  },
  
  // Estilos de Acciones
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  actionButton: {
    padding: 15,
    borderRadius: 8,
    flex: 1,
    marginHorizontal: 5,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#ffc107', // Amarillo/Naranja para editar
  },
  deleteButton: {
    backgroundColor: '#dc3545', // Rojo para eliminar
  },
  actionText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  }
});