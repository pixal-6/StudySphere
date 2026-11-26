import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Card, Text, TextInput } from 'react-native-paper';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import type { RootStackParamList } from '../navigation/types';
import { auth, db } from '../services/firebase';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props): React.JSX.Element {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleRegister() {
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      Alert.alert('Missing details', 'Complete all fields before registering.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Weak password', 'Use a password with at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      Alert.alert('Passwords do not match', 'Check both password fields.');
      return;
    }

    try {
      setBusy(true);
      const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
      await updateProfile(credential.user, { displayName: name.trim() });
      await setDoc(doc(db, 'users', credential.user.uid), {
        uid: credential.user.uid,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        createdAt: serverTimestamp(),
      }, { merge: true });
      // Auth state changes automatically and the root navigator opens the dashboard.
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to create the account.';
      Alert.alert('Registration failed', message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.heading}>
          <Text variant="headlineLarge" style={styles.title}>Create account</Text>
          <Text variant="bodyLarge" style={styles.subtitle}>Start building your study space.</Text>
        </View>
        <Card style={styles.card}>
          <Card.Content>
            <TextInput label="Full name" value={name} onChangeText={setName} mode="outlined" style={styles.input} />
            <TextInput label="Email address" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" mode="outlined" style={styles.input} />
            <TextInput label="Password (minimum 6 characters)" value={password} onChangeText={setPassword} secureTextEntry mode="outlined" style={styles.input} />
            <TextInput label="Confirm password" value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry mode="outlined" style={styles.input} />
            <Button mode="contained" onPress={handleRegister} loading={busy} disabled={busy} style={styles.button}>Register</Button>
            <Button mode="text" onPress={() => navigation.navigate('Login')}>Already have an account? Login</Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#F6F7FB' },
  content: { flexGrow: 1, justifyContent: 'center', padding: 22 },
  heading: { marginBottom: 24 },
  title: { color: '#20213A', fontWeight: '800' },
  subtitle: { color: '#777B91', marginTop: 7 },
  card: { borderRadius: 20, backgroundColor: '#FFFFFF' },
  input: { marginBottom: 12, backgroundColor: '#FFFFFF' },
  button: { marginTop: 8, marginBottom: 10, paddingVertical: 5 },
});
