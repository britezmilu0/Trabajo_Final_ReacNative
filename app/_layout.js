// app/_layout.tsx (o .js)
import { Stack } from 'expo-router';
import { NotesProvider } from '../context/notesContext'; 

export default function RootLayout() {
  return (
   
    <NotesProvider>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} /> 
        <Stack.Screen name="create" options={{ presentation: 'modal', title: 'Nueva Nota' }} />
      </Stack>
    </NotesProvider>
  );
}