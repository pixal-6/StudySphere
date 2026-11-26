import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Button, Card, Text, TextInput } from 'react-native-paper';
import { signOut, updateProfile } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { auth, db } from '../services/firebase';

export default function ProfileScreen(): React.JSX.Element {
  const { user } = useAuth();
  const [name, setName] = useState(user?.displayName ?? '');
  const [course, setCourse] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      if (!user) return;
      try {
        const profile = await getDoc(doc(db, 'users', user.uid));
        if (active && profile.exists()) {
          const data = profile.data();
          setName(data.name ?? user.displayName ?? '');
          setCourse(data.course ?? '');
        }
      } catch {
        // The account details remain visible even if the profile document is not available.
      }
    }
    void loadProfile();
    return () => { active = false; };
  }, [user]);

  async function saveProfile() {
    if (!user) return;
    if (!name.trim()) {
      Alert.alert('Name required', 'Enter your name before saving.');
      return;
    }
    try {
      setBusy(true);
      await updateProfile(user, { displayName: name.trim() });
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: name.trim(),
        email: user.email ?? '',
        course: course.trim(),
        updatedAt: serverTimestamp(),
      }, { merge: true });
      Alert.alert('Profile updated', 'Your profile has been saved.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to save profile.';
      Alert.alert('Save failed', message);
    } finally {
      setBusy(false);
    }
  }

  async function handleLogout() {
    try {
      await signOut(auth);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to log out.';
      Alert.alert('Logout failed', message);
    }
  }

  const initials = (name.trim() || user?.email || 'S').slice(0, 1).toUpperCase();

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text variant="headlineMedium" style={styles.heading}>My Profile</Text>
      <Card style={styles.card}>
        <Card.Content style={styles.profileTop}>
          <Avatar.Text size={72} label={initials} style={styles.avatar} />
          <Text variant="titleLarge" style={styles.profileName}>{name || 'Student'}</Text>
          <Text variant="bodyMedium" style={styles.email}>{user?.email}</Text>
        </Card.Content>
        <Card.Content>
          <TextInput label="Full name" value={name} onChangeText={setName} mode="outlined" style={styles.input} />
          <TextInput label="Course / Department" value={course} onChangeText={setCourse} mode="outlined" style={styles.input} />
          <Button mode="contained" onPress={saveProfile} loading={busy} disabled={busy}>Save profile</Button>
        </Card.Content>
      </Card>
      <View style={styles.logoutArea}>
        <Button mode="outlined" textColor="#C0392B" onPress={handleLogout}>Logout</Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F7FB' },
  content: { padding: 20, paddingBottom: 40 },
  heading: { color: '#20213A', fontWeight: '800', marginBottom: 18 },
  card: { borderRadius: 20, backgroundColor: '#FFFFFF' },
  profileTop: { alignItems: 'center', paddingVertical: 22 },
  avatar: { backgroundColor: '#E2DFFF', marginBottom: 12 },
  profileName: { color: '#20213A', fontWeight: '700' },
  email: { color: '#777B91', marginTop: 4 },
  input: { marginBottom: 13, backgroundColor: '#FFFFFF' },
  logoutArea: { marginTop: 22 },
});
