// context/NotesContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadNotes, saveNotes } from '../utils/storage';
import 'react-native-get-random-values';
import { v4 as uuidv4 } from 'uuid'; 


const NotesContext = createContext();

export const NotesProvider = ({ children }) => {
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  
  useEffect(() => {
    const fetchNotes = async () => {
      const storedNotes = await loadNotes();
      setNotes(storedNotes);
      setIsLoading(false);
    };
    fetchNotes();
  }, []);

  useEffect(() => {
    if (!isLoading) {
      
      saveNotes(notes); 
    }
  }, [notes, isLoading]);


  
  const createNote = (title, description, imageUri) => {
    const newNote = {
      id: uuidv4(), 
      title,
      description,
      imageUri,
      date: new Date().toISOString(), 
    };
   
    setNotes((prevNotes) => [newNote, ...prevNotes]); 
  };

  
  const getNoteById = (id) => notes.find(note => note.id === id);

  
  const updateNote = (id, newTitle, newDescription, newImageUri) => {
    setNotes((prevNotes) =>
      prevNotes.map((note) =>
        note.id === id
          ? {
              ...note,
              title: newTitle,
              description: newDescription,
              
              imageUri: newImageUri || note.imageUri, 
              date: new Date().toISOString(), 
            }
          : note 
      )
    );
  };

  
  const deleteNote = (id) => {
    setNotes((prevNotes) => prevNotes.filter((note) => note.id !== id));
  };

  return (
    <NotesContext.Provider
      value={{ notes, isLoading, createNote, getNoteById, updateNote, deleteNote }}
    >
      {children}
    </NotesContext.Provider>
  );
};


export const useNotes = () => useContext(NotesContext);