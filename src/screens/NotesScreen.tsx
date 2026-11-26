import React, { useEffect, useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, View } from 'react-native';
import { Button, Card, Divider, Text, TextInput } from 'react-native-paper';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';

type StudyNote = {
  id: string;
  title: string;
  body: string;
  createdAt?: Timestamp;
};

export default function NotesScreen(): React.JSX.Element {
  const { user } = useAuth();
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user) return;
    const notesQuery = query(collection(db, 'notes'), where('userId', '==', user.uid));
    return onSnapshot(
      notesQuery,
      snapshot => {
        const items = snapshot.docs.map(item => ({ id: item.id, ...item.data() } as StudyNote));
        items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setNotes(items);
        setError('');
      },
      () => setError('Could not load notes. Check your Firestore rules and connection.'),
    );
  }, [user]);

  const buttonLabel = useMemo(() => (editingId ? 'Update note' : 'Save note'), [editingId]);

  async function saveNote() {
    if (!user) return;
    if (!title.trim() || !body.trim()) {
      Alert.alert('Incomplete note', 'Enter both a title and note content.');
      return;
    }

    try {
      setBusy(true);
      const noteData = {
        title: title.trim(),
        body: body.trim(),
        userId: user.uid,
        updatedAt: serverTimestamp(),
      };
      if (editingId) {
        await updateDoc(doc(db, 'notes', editingId), noteData);
      } else {
        await addDoc(collection(db, 'notes'), { ...noteData, createdAt: serverTimestamp() });
      }
      setTitle('');
      setBody('');
      setEditingId(null);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save note.';
      Alert.alert('Save failed', message);
    } finally {
      setBusy(false);
    }
  }

  function startEdit(note: StudyNote) {
    setEditingId(note.id);
    setTitle(note.title);
    setBody(note.body);
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle('');
    setBody('');
  }

  function confirmDelete(note: StudyNote) {
    Alert.alert('Delete note?', `Delete “${note.title}”?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteDoc(doc(db, 'notes', note.id));
          } catch (error) {
            const message = error instanceof Error ? error.message : 'Unable to delete note.';
            Alert.alert('Delete failed', message);
          }
        },
      },
    ]);
  }

  return (
    <View style={styles.screen}>
      <FlatList
        data={notes}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            <Text variant="headlineMedium" style={styles.heading}>My Notes</Text>
            <Text variant="bodyMedium" style={styles.subtitle}>Your notes are saved to Cloud Firestore.</Text>
            <Card style={styles.editor}>
              <Card.Content>
                <Text variant="titleMedium" style={styles.editorTitle}>{editingId ? 'Edit note' : 'Create a note'}</Text>
                <TextInput label="Note title" value={title} onChangeText={setTitle} mode="outlined" style={styles.input} />
                <TextInput label="Write your notes here" value={body} onChangeText={setBody} mode="outlined" multiline numberOfLines={4} style={styles.input} />
                <Button mode="contained" onPress={saveNote} loading={busy} disabled={busy}>{buttonLabel}</Button>
                {editingId ? <Button mode="text" onPress={cancelEdit}>Cancel editing</Button> : null}
              </Card.Content>
            </Card>
            <Text variant="titleLarge" style={styles.listHeading}>Saved notes ({notes.length})</Text>
            {error ? <Text style={styles.error}>{error}</Text> : null}
          </>
        }
        ListEmptyComponent={<Text style={styles.empty}>No notes yet. Add your first study note above.</Text>}
        renderItem={({ item }) => (
          <Card style={styles.noteCard}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.noteTitle}>{item.title}</Text>
              <Text variant="bodyMedium" style={styles.noteBody}>{item.body}</Text>
              <Divider style={styles.divider} />
              <View style={styles.actions}>
                <Button compact onPress={() => startEdit(item)}>Edit</Button>
                <Button compact textColor="#C0392B" onPress={() => confirmDelete(item)}>Delete</Button>
              </View>
            </Card.Content>
          </Card>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F7FB' },
  content: { padding: 18, paddingBottom: 32 },
  heading: { color: '#20213A', fontWeight: '800' },
  subtitle: { color: '#777B91', marginTop: 5, marginBottom: 17 },
  editor: { borderRadius: 18, backgroundColor: '#FFFFFF' },
  editorTitle: { color: '#20213A', fontWeight: '700', marginBottom: 12 },
  input: { marginBottom: 12, backgroundColor: '#FFFFFF' },
  listHeading: { color: '#20213A', fontWeight: '700', marginTop: 23, marginBottom: 10 },
  noteCard: { marginBottom: 12, borderRadius: 16, backgroundColor: '#FFFFFF' },
  noteTitle: { color: '#20213A', fontWeight: '700' },
  noteBody: { color: '#55596C', lineHeight: 21, marginTop: 7 },
  divider: { marginTop: 13, marginBottom: 5 },
  actions: { flexDirection: 'row', justifyContent: 'flex-end' },
  empty: { color: '#777B91', textAlign: 'center', paddingVertical: 24 },
  error: { color: '#C0392B', marginBottom: 10 },
});
