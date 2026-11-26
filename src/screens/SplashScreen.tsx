import React from 'react';
import { Image, StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';

export default function SplashScreen(): React.JSX.Element {
  return (
    <View style={styles.container}>
      <Image source={require('../assets/studysphere-icon.png')} style={styles.logo} />
      <Text variant="headlineMedium" style={styles.title}>StudySphere</Text>
      <Text variant="bodyMedium" style={styles.subtitle}>Your space to learn and grow</Text>
      <ActivityIndicator style={styles.loader} color="#5146E5" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F6F7FB',
    padding: 24,
  },
  logo: { width: 124, height: 124, marginBottom: 18, borderRadius: 28 },
  title: { fontWeight: '800', color: '#20213A' },
  subtitle: { marginTop: 7, color: '#777B91' },
  loader: { marginTop: 32 },
});
