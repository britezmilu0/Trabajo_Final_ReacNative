// app/(tabs)/index.js
import React from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { Link, Stack } from 'expo-router';
import { useNotes } from '../../context/notesContext';

export default function IndexScreen() {
  // Obtener notas y estado de carga del contexto
  const { notes, isLoading } = useNotes();

  // Muestra un indicador de carga si los datos aún no están listos
  if (isLoading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#007bff" />
        <Text>Cargando notas...</Text>
      </View>
    );
  }

  // Función para renderizar cada elemento de la lista (FlatList)
  const renderItem = ({ item }) => (
    // Link envuelve el elemento y maneja la navegación a la ruta dinámica /note/[id]
    <Link href={`/note/${item.id}`} asChild>
      <TouchableOpacity style={styles.noteItem}>
        {/* Requisito: Mostrar miniatura de la imagen */}
        {item.imageUri && (
          <Image source={{ uri: item.imageUri }} style={styles.thumbnail} />
        )}
        <View style={styles.textContainer}>
          {/* Requisito: Mostrar el Título */}
          <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          <Text style={styles.date}>
            Creada: {new Date(item.date).toLocaleDateString()}
          </Text>
        </View>
      </TouchableOpacity>
    </Link>
  );

  return (
    <View style={styles.container}>
      
      {/* Configuración del encabezado de la pila (Stack) */}
      <Stack.Screen options={{ title: '📸 Mis Notas', headerShown: true }} />
      
      {/* Botón Flotante para Crear (CREATE) */}
      <Link href="/create" asChild>
        <TouchableOpacity style={styles.fab}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      </Link>

      {notes.length === 0 ? (
        <Text style={styles.emptyText}>
          No tienes notas. Presiona el '+' para crear una nueva nota fotográfica.
        </Text>
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

// Estilos de la aplicación
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f0f0f0' },
  center: { justifyContent: 'center', alignItems: 'center' },
  list: { padding: 10 },
  noteItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    padding: 10,
    marginVertical: 5,
    borderRadius: 8,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 2,
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 4,
    marginRight: 10,
    backgroundColor: '#ccc', // Fondo por si la imagen tarda en cargar
  },
  textContainer: { flex: 1 },
  title: { fontSize: 16, fontWeight: 'bold' },
  date: { fontSize: 12, color: 'gray' },
  fab: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    right: 30,
    bottom: 30,
    backgroundColor: '#007bff',
    borderRadius: 30,
    zIndex: 10, // Asegura que esté por encima de la lista
    elevation: 4,
  },
  fabText: { fontSize: 30, color: 'white', lineHeight: 30 },
  emptyText: { textAlign: 'center', marginTop: 50, fontSize: 16, color: 'gray', paddingHorizontal: 20 },
});