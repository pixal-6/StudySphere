import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, Card, Text, TextInput } from 'react-native-paper';
import { signInWithEmailAndPassword } from 'firebase/auth';
import type { RootStackParamList } from '../navigation/types';
import { auth } from '../services/firebase';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props): React.JSX.Element {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleLogin() {
    if (!email.trim() || !password) {
      Alert.alert('Missing details', 'Enter your email address and password.');
      return;
    }
    try {
      setBusy(true);
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to sign in.';
      Alert.alert('Login failed', message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.heading}>
          <Text variant="headlineLarge" style={styles.title}>Welcome back</Text>
          <Text variant="bodyLarge" style={styles.subtitle}>Sign in to continue learning.</Text>
        </View>
        <Card mode="elevated" style={styles.card}>
          <Card.Content>
            <TextInput
              label="Email address"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              mode="outlined"
              style={styles.input}
            />
            <TextInput
              label="Password"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoComplete="password"
              mode="outlined"
              style={styles.input}
            />
            <Button mode="contained" onPress={handleLogin} loading={busy} disabled={busy} style={styles.button}>
              Login
            </Button>
            <Button mode="text" onPress={() => navigation.navigate('Register')}>
              New here? Create an account
            </Button>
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
  input: { marginBottom: 14, backgroundColor: '#FFFFFF' },
  button: { marginTop: 8, marginBottom: 10, paddingVertical: 5 },
});
