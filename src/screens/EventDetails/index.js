import React, { useMemo, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  Image,
  ScrollView,
  ActivityIndicator,
  Platform,
  StatusBar,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSelector, useDispatch } from 'react-redux';
import { Colors } from '../../styles/colors';
import { addFavorite, removeFavorite } from '../../features/favorites';
import { useAddFavoriteMutation, useRemoveFavoriteMutation } from '../../features/favorites/api';
import { useGetEventQuery } from '../../features/events/api';
import { useCreateBookingMutation, useGetBookingsQuery, useDeleteBookingMutation } from '../../features/bookings/api';

const EventDetailsScreen = ({ route }) => {
  const { eventId } = route.params ?? {};
  const favoriteIds = useSelector((state) => state.favorites.ids);
  const bookings = useSelector((state) => state.bookings.list);
  const isAuthenticated = useSelector((state) => !!state.auth.token);
  const userId = useSelector((state) => state.auth.user?._id || state.auth.user?.id);
  const dispatch = useDispatch();
  const [addFavoriteApi] = useAddFavoriteMutation();
  const [removeFavoriteApi] = useRemoveFavoriteMutation();
  const [createBooking] = useCreateBookingMutation();
  const [deleteBooking] = useDeleteBookingMutation();
  useGetBookingsQuery({ userId }, { skip: !isAuthenticated, refetchOnMountOrArgChange: true });
  
  // Используем API для получения события
  const { data: event, isLoading, error, refetch, isFetching } = useGetEventQuery(eventId);
  const [refreshing, setRefreshing] = React.useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refetch();
    } catch {}
    setRefreshing(false);
  }, [refetch]);
  
  const gallery = useMemo(() => {
    if (!event) return [];
    // Используем images из API, если есть, иначе используем image
    if (event.images && event.images.length > 0) {
      return event.images;
    }
    if (event.image) {
      return [event.image];
    }
    return [];
  }, [event]);

  const normalizeId = useCallback((v) => (v?._id || v?.id || v)?.toString?.() ?? '', []);
  const eventIdForFavorites = normalizeId(event?._id || event?.id || eventId);
  const isFavorite = favoriteIds.includes(eventIdForFavorites);
  const categories = useMemo(() => {
    if (!event) return [];
    if (Array.isArray(event.categories) && event.categories.length > 0) {
      return event.categories.filter(Boolean);
    }
    return event.category ? [event.category] : [];
  }, [event]);

  const toggleFavorite = useCallback(async () => {
    if (!eventIdForFavorites) return;
    const currentlyFav = favoriteIds.includes(eventIdForFavorites);
    try {
      if (currentlyFav) {
        dispatch(removeFavorite(eventIdForFavorites));
        await removeFavoriteApi(eventIdForFavorites);
      } else {
        dispatch(addFavorite(eventIdForFavorites));
        await addFavoriteApi(eventIdForFavorites);
      }
    } catch {
      // rollback on failure
      if (currentlyFav) {
        dispatch(addFavorite(eventIdForFavorites));
      } else {
        dispatch(removeFavorite(eventIdForFavorites));
      }
    }
  }, [eventIdForFavorites, favoriteIds, dispatch, addFavoriteApi, removeFavoriteApi]);

  const bookingsList = bookings;
  const bookedSet = useMemo(
    () => new Set((bookingsList || []).map((b) => normalizeId(b.eventId))),
    [bookingsList, normalizeId]
  );

  const isBooked = bookedSet.has(eventIdForFavorites);

  const handleBooking = useCallback(async () => {
    if (!eventIdForFavorites) return;
    try {
      if (isBooked) {
        await deleteBooking({ eventId: eventIdForFavorites }).unwrap();
      } else {
        await createBooking({ eventId: eventIdForFavorites }).unwrap();
      }
    } catch (e) {
      console.warn('Booking toggle failed', e);
    }
  }, [isBooked, deleteBooking, createBooking, eventIdForFavorites]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>Ładowanie...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !event) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Nie znaleziono wydarzenia.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing || isFetching} onRefresh={onRefresh} />
        }
      >
        <View style={styles.container}>
          <View style={styles.headerRow}>
            <View style={styles.headerContent}>
              {categories.length > 0 && (
                <Text style={styles.category}>{categories.join(', ')}</Text>
              )}
              <Text style={styles.title}>{event.title}</Text>
              {event.city && (
                <Text style={styles.location}>{event.city}</Text>
              )}
            </View>
            <TouchableOpacity
              style={styles.favoriteToggle}
              onPress={toggleFavorite}
            >
              <Ionicons
                name={isFavorite ? 'heart' : 'heart-outline'}
                size={24}
                color={isFavorite ? Colors.accent : Colors.secondary}
              />
            </TouchableOpacity>
          </View>

          {gallery.length > 0 ? (
            <FlatList
              data={gallery}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item, index) => `${item}-${index}`}
              renderItem={({ item }) => (
                <Image
                  source={{ uri: item || 'https://placehold.co/600x400?text=Event' }}
                  style={styles.galleryImage}
                  resizeMode="cover"
                />
              )}
              contentContainerStyle={styles.galleryContainer}
            />
          ) : (
            <Image
              source={{ uri: 'https://placehold.co/600x400?text=Event' }}
              style={styles.placeholderImage}
              resizeMode="cover"
            />
          )}

          {event.description && (
            <>
              <Text style={styles.sectionTitle}>Opis</Text>
              <Text style={styles.description}>{event.description}</Text>
            </>
          )}

          <View style={styles.infoBox}>
            <Text style={styles.infoLabel}>Data i godzina</Text>
            <Text style={styles.infoValue}>
              {event.date
                ? new Date(event.date).toLocaleString('pl-PL', {
                    day: '2-digit',
                    month: '2-digit',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: false,
                  })
                : 'Nie określono'}
            </Text>
          </View>

          {event.maxParticipants && (
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Maksymalna liczba uczestników</Text>
              <Text style={styles.infoValue}>{event.maxParticipants}</Text>
            </View>
          )}

          {event.price !== undefined && (
            <View style={styles.infoBox}>
              <Text style={styles.infoLabel}>Cena</Text>
              <Text style={styles.infoValue}>
                {event.price > 0 ? `${event.price} PLN` : 'Darmowe'}
              </Text>
            </View>
          )}

          <View style={styles.actions}>
            <TouchableOpacity style={[styles.bookButton, isBooked && styles.bookedButton]} onPress={handleBooking}>
              <Text style={[styles.bookButtonText, isBooked && styles.bookedButtonText]}>
                {isBooked ? 'Zarezerwowane' : 'Rezerwuj'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 16) : 0,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  container: {
    backgroundColor: Colors.background,
    padding: 24,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  loadingText: {
    marginTop: 12,
    color: Colors.textSecondary,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  emptyText: {
    color: Colors.textSecondary,
  },
  headerContent: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  category: {
    color: Colors.secondary,
    marginBottom: 8,
    fontWeight: '600',
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  location: {
    color: Colors.textSecondary,
    marginBottom: 8,
  },
  favoriteToggle: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    width: 42,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  galleryContainer: {
    paddingVertical: 12,
  },
  galleryImage: {
    width: 300,
    height: 200,
    borderRadius: 14,
    marginRight: 12,
    backgroundColor: Colors.border,
  },
  placeholderImage: {
    width: '100%',
    height: 200,
    borderRadius: 14,
    backgroundColor: Colors.border,
    marginBottom: 12,
  },
  sectionTitle: {
    marginTop: 18,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  description: {
    color: Colors.textSecondary,
    lineHeight: 22,
    marginBottom: 18,
  },
  infoBox: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  infoLabel: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: 4,
  },
  infoValue: {
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  actions: {
    marginTop: 20,
  },
  bookButton: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 14,
    backgroundColor: Colors.primary,
    alignItems: 'center',
  },
  bookedButton: {
    backgroundColor: Colors.primary + '22', // лёгкое осветление того же цвета
  },
  bookButtonText: {
    color: Colors.surface,
    fontWeight: '700',
  },
  bookedButtonText: {
    color: Colors.textPrimary,
  },
});

export default EventDetailsScreen;

