// utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const NOTES_KEY = 'photo_notes_data';

/**
 * Carga todas las notas desde AsyncStorage.
 * @returns {Promise<Array>} Un array de objetos de notas.
 */
export const loadNotes = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(NOTES_KEY);
    // Si no hay datos, retorna un array vacío.
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error al cargar las notas:', e);
    return [];
  }
};

/**
 * Guarda el array completo de notas en AsyncStorage.
 * @param {Array} notes - El array de objetos de notas a guardar.
 */
export const saveNotes = async (notes) => {
  try {
    const jsonValue = JSON.stringify(notes);
    await AsyncStorage.setItem(NOTES_KEY, jsonValue);
  } catch (e) {
    console.error('Error al guardar las notas:', e);
  }
};