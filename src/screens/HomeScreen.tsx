import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { Avatar, Button, Card, Text } from 'react-native-paper';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../services/firebase';
import type { MainTabParamList } from '../navigation/types';

type Props = BottomTabScreenProps<MainTabParamList, 'Home'>;

export default function HomeScreen({ navigation }: Props): React.JSX.Element {
  const { user } = useAuth();
  const [noteCount, setNoteCount] = useState(0);
  const displayName = user?.displayName?.trim() || user?.email?.split('@')[0] || 'Student';

  useEffect(() => {
    if (!user) return;
    const notesQuery = query(collection(db, 'notes'), where('userId', '==', user.uid));
    return onSnapshot(notesQuery, snapshot => setNoteCount(snapshot.size), () => setNoteCount(0));
  }, [user]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <View style={styles.topRow}>
        <View style={styles.greeting}>
          <Text variant="bodyMedium" style={styles.muted}>STUDENT DASHBOARD</Text>
          <Text variant="headlineMedium" style={styles.title}>Hello, {displayName}</Text>
          <Text variant="bodyMedium" style={styles.muted}>Make today count.</Text>
        </View>
        <Avatar.Text size={52} label={displayName.slice(0, 1).toUpperCase()} style={styles.avatar} />
      </View>

      <Card style={styles.hero}>
        <Card.Content>
          <Text variant="titleLarge" style={styles.heroTitle}>Your learning space</Text>
          <Text variant="bodyMedium" style={styles.heroText}>Keep your study notes organised and discover your next book.</Text>
          <Button mode="contained" buttonColor="#FFFFFF" textColor="#5146E5" onPress={() => navigation.navigate('Explore')} style={styles.heroButton}>Explore books</Button>
        </Card.Content>
      </Card>

      <Text variant="titleLarge" style={styles.sectionTitle}>Your activity</Text>
      <Card style={styles.statCard}>
        <Card.Content style={styles.statContent}>
          <View>
            <Text variant="bodyMedium" style={styles.muted}>Saved study notes</Text>
            <Text variant="displaySmall" style={styles.statNumber}>{noteCount}</Text>
          </View>
          <Button mode="outlined" onPress={() => navigation.navigate('Notes')}>Open notes</Button>
        </Card.Content>
      </Card>

      <Text variant="titleLarge" style={styles.sectionTitle}>Quick access</Text>
      <View style={styles.quickRow}>
        <Card style={styles.quickCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.quickTitle}>My Notes</Text>
            <Text variant="bodySmall" style={styles.muted}>Create and manage notes</Text>
            <Button compact onPress={() => navigation.navigate('Notes')}>Open</Button>
          </Card.Content>
        </Card>
        <Card style={styles.quickCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.quickTitle}>Book Explorer</Text>
            <Text variant="bodySmall" style={styles.muted}>Search learning resources</Text>
            <Button compact onPress={() => navigation.navigate('Explore')}>Explore</Button>
          </Card.Content>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F7FB' },
  content: { padding: 20, paddingBottom: 34 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  greeting: { flex: 1, paddingRight: 12 },
  title: { color: '#20213A', fontWeight: '800', marginTop: 5 },
  muted: { color: '#777B91' },
  avatar: { backgroundColor: '#E2DFFF' },
  hero: { backgroundColor: '#5146E5', borderRadius: 20 },
  heroTitle: { color: '#FFFFFF', fontWeight: '800' },
  heroText: { color: '#EAE8FF', marginTop: 8, lineHeight: 21 },
  heroButton: { alignSelf: 'flex-start', marginTop: 18 },
  sectionTitle: { color: '#20213A', fontWeight: '700', marginTop: 24, marginBottom: 12 },
  statCard: { borderRadius: 18, backgroundColor: '#FFFFFF' },
  statContent: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statNumber: { color: '#5146E5', fontWeight: '800', marginTop: 4 },
  quickRow: { flexDirection: 'row', gap: 12 },
  quickCard: { flex: 1, borderRadius: 16, backgroundColor: '#FFFFFF' },
  quickTitle: { color: '#20213A', fontWeight: '700', marginBottom: 5 },
});
