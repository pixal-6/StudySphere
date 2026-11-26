import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Image, StyleSheet, View } from 'react-native';
import { Button, Card, Searchbar, Text } from 'react-native-paper';

type Book = {
  key: string;
  title: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
};

type SearchResponse = { docs?: Book[] };

export default function ExploreScreen(): React.JSX.Element {
  const [searchText, setSearchText] = useState('computer science');
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchBooks = useCallback(async (term: string) => {
    const cleaned = term.trim();
    if (!cleaned) {
      setBooks([]);
      setError('Enter a title, subject or author to search.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(cleaned)}&limit=20&fields=key,title,author_name,first_publish_year,cover_i`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Book search failed (${response.status}).`);
      const data = (await response.json()) as SearchResponse;
      setBooks(data.docs ?? []);
      if (!data.docs?.length) setError('No books found. Try a different search.');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to contact Open Library.');
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void searchBooks('computer science');
  }, [searchBooks]);

  return (
    <View style={styles.screen}>
      <FlatList
        data={books}
        keyExtractor={(item, index) => item.key || `${item.title}-${index}`}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <>
            <Text variant="headlineMedium" style={styles.heading}>Book Explorer</Text>
            <Text variant="bodyMedium" style={styles.subtitle}>Search books using the Open Library API.</Text>
            <Searchbar
              placeholder="Search books or authors"
              value={searchText}
              onChangeText={setSearchText}
              onSubmitEditing={() => void searchBooks(searchText)}
              style={styles.search}
            />
            <Button mode="contained" onPress={() => void searchBooks(searchText)} loading={loading} disabled={loading} style={styles.searchButton}>Search books</Button>
            {loading ? <ActivityIndicator style={styles.loader} color="#5146E5" /> : null}
            {error ? <Text style={styles.message}>{error}</Text> : null}
            <Text variant="titleMedium" style={styles.resultsTitle}>Search results</Text>
          </>
        }
        renderItem={({ item }) => (
          <Card style={styles.bookCard}>
            <Card.Content style={styles.bookRow}>
              {item.cover_i ? (
                <Image source={{ uri: `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg` }} style={styles.cover} />
              ) : (
                <View style={styles.coverPlaceholder}><Text style={styles.coverEmoji}>📘</Text></View>
              )}
              <View style={styles.bookInfo}>
                <Text variant="titleMedium" style={styles.bookTitle}>{item.title || 'Untitled book'}</Text>
                <Text variant="bodySmall" style={styles.bookMeta}>{item.author_name?.slice(0, 2).join(', ') || 'Author not listed'}</Text>
                <Text variant="bodySmall" style={styles.bookMeta}>{item.first_publish_year ? `First published: ${item.first_publish_year}` : 'Publication year unavailable'}</Text>
              </View>
            </Card.Content>
          </Card>
        )}
        ListEmptyComponent={!loading && !error ? <Text style={styles.message}>No results to display.</Text> : null}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F6F7FB' },
  content: { padding: 18, paddingBottom: 30 },
  heading: { color: '#20213A', fontWeight: '800' },
  subtitle: { color: '#777B91', marginTop: 5, marginBottom: 15 },
  search: { backgroundColor: '#FFFFFF', borderRadius: 14 },
  searchButton: { marginTop: 10 },
  loader: { marginTop: 16 },
  message: { color: '#777B91', textAlign: 'center', marginVertical: 16 },
  resultsTitle: { color: '#20213A', fontWeight: '700', marginTop: 20, marginBottom: 10 },
  bookCard: { borderRadius: 16, backgroundColor: '#FFFFFF', marginBottom: 11 },
  bookRow: { flexDirection: 'row', alignItems: 'center' },
  cover: { width: 62, height: 88, borderRadius: 7, backgroundColor: '#ECECF5' },
  coverPlaceholder: { width: 62, height: 88, borderRadius: 7, backgroundColor: '#ECEBFF', alignItems: 'center', justifyContent: 'center' },
  coverEmoji: { fontSize: 27 },
  bookInfo: { flex: 1, marginLeft: 13 },
  bookTitle: { color: '#20213A', fontWeight: '700' },
  bookMeta: { color: '#777B91', marginTop: 5 },
});
