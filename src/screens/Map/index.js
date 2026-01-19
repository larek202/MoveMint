import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Platform,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { useSelector } from 'react-redux';
import { Colors } from '../../styles/colors';
import { useListEventsQuery } from '../../features/events/api';

const MapScreen = () => {
  const selectorEvents = useSelector((state) => state.events.list);
  const { refetch, isFetching } = useListEventsQuery();
  const [refreshing, setRefreshing] = useState(false);
  const [cityFilter, setCityFilter] = useState(selectorEvents[0]?.city ?? '');
  const events = selectorEvents;
  const cities = Array.from(new Set(events.map((event) => event.city)));
  const filtered = useMemo(
    () => events.filter((event) => (cityFilter ? event.city === cityFilter : true)),
    [events, cityFilter]
  );
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.eventRow}>
            <View style={styles.dot} />
            <View>
              <Text style={styles.eventName}>{item.title}</Text>
              <Text style={styles.eventMeta}>{item.city}</Text>
            </View>
          </View>
        )}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title}>Mapa wydarzeń</Text>
            <View style={styles.row}>
              <Text style={styles.small}>Wybierz miasto</Text>
              <Text style={styles.small}>{filtered.length} lokale</Text>
            </View>
            <View style={styles.chipRow}>
              {cities.map((city) => (
                <TouchableOpacity
                  key={city}
                  style={[styles.chip, cityFilter === city && styles.chipActive]}
                  onPress={() => setCityFilter(city)}
                >
                  <Text
                    style={[
                      styles.chipText,
                      cityFilter === city && styles.chipTextActive,
                    ]}
                  >
                    {city}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.mapPlaceholder}>
              <Image
                source={{
                  uri: 'https://images.unsplash.com/photo-1435224654926-ecc9f7fa028c?auto=format&fit=crop&w=900&q=60',
                }}
                style={styles.mapImage}
              />
              <Text style={styles.mapLabel}>Nadchodzące aktywności w Twojej okolicy</Text>
            </View>
          </View>
        }
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        refreshControl={
          <RefreshControl refreshing={refreshing || isFetching} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 16) : 0,
  },
  header: {
    padding: 20,
    paddingTop: 24,
    backgroundColor: Colors.background,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  small: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 18,
  },
  chip: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 16,
    marginRight: 8,
    marginBottom: 12,
    backgroundColor: Colors.surface,
  },
  chipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    color: Colors.textSecondary,
  },
  chipTextActive: {
    color: Colors.surface,
  },
  mapPlaceholder: {
    height: 220,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 18,
    overflow: 'hidden',
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  mapLabel: {
    position: 'absolute',
    bottom: 12,
    left: 16,
    color: Colors.surface,
    fontWeight: '600',
    backgroundColor: 'rgba(15,23,42,0.6)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  eventRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 6,
    backgroundColor: Colors.primary,
    marginRight: 12,
  },
  eventName: {
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  eventMeta: {
    color: Colors.textSecondary,
    fontSize: 13,
    marginTop: 4,
  },
  separator: {
    height: 1,
    backgroundColor: Colors.border,
  },
});

export default MapScreen;

