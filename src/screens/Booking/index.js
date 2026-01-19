import React, { useMemo, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
  Platform,
  StatusBar,
  RefreshControl,
  Image,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Colors } from '../../styles/colors';
import EventCard from '../../components/EventCard';
import { useListEventsQuery } from '../../features/events/api';
import { useGetBookingsQuery, useDeleteBookingMutation } from '../../features/bookings/api';
import { addFavorite, removeFavorite } from '../../features/favorites';

const BookingScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const bookings = useSelector((state) => state.bookings.list);
  const eventsFromStore = useSelector((state) => state.events.list);
  const favoriteIds = useSelector((state) => state.favorites.ids);
  const isAuthenticated = useSelector((state) => !!state.auth.token);
  const userId = useSelector((state) => state.auth.user?._id || state.auth.user?.id);
  const { data: bookingsData, refetch: refetchBookings, isFetching: isFetchingBookings } = useGetBookingsQuery(
    { userId },
    { skip: !isAuthenticated, refetchOnMountOrArgChange: true }
  );
  const [cancelBooking] = useDeleteBookingMutation();

  const bookingsList = Array.isArray(bookingsData?.bookings)
    ? bookingsData.bookings
    : Array.isArray(bookingsData)
      ? bookingsData
      : bookings;

  const { data: eventsData, refetch: refetchEvents, isFetching: isFetchingEvents } = useListEventsQuery();
  const events = Array.isArray(eventsData) ? eventsData : eventsFromStore;

  const enriched = useMemo(() => {
    const now = Date.now();
    return bookingsList
      .map((booking) => {
        const event =
          events.find((e) => (e._id || e.id) === booking.eventId) ||
          booking.event ||
          null;
        if (!event) return null;
        const isPast = event.date ? new Date(event.date).getTime() < now : false;
        return {
          ...booking,
          event,
          isPast,
        };
      })
      .filter(Boolean);
  }, [bookingsList, events]);

  const favorites = useMemo(() => {
    return events.filter((event) => favoriteIds.includes(event._id || event.id));
  }, [events, favoriteIds]);
  const [refreshing, setRefreshing] = useState(false);
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([refetchEvents(), refetchBookings()]);
    setRefreshing(false);
  }, [refetchEvents, refetchBookings]);

  const renderHeader = () => (
    <View style={styles.header}>
      <Text style={styles.title}>Moje rezerwacje</Text>
      {favorites.length > 0 && (
        <View style={styles.favoriteBlock}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Ulubione</Text>
            <Text style={styles.sectionHint}>{favorites.length} wydarzeń</Text>
          </View>
          <FlatList
            data={favorites}
            horizontal
            keyExtractor={(item) => item._id || item.id}
            showsHorizontalScrollIndicator={false}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.smallCard}
                onPress={() => navigation.navigate('EventDetails', { eventId: item._id || item.id })}
              >
                <Text style={styles.smallCardTitle}>{item.title}</Text>
              <Text style={styles.smallCardMeta}>
                {item.city || '—'} • {(item.categories && item.categories.join(', ')) || item.category || '—'}
              </Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <FlatList
        data={enriched}
        keyExtractor={(item) => item._id || item.id || item.eventId}
        renderItem={({ item }) => (
          <View style={[styles.bookingCard, item.isPast && styles.bookingCardPast]}>
            {item.event.images && item.event.images.length > 0 ? (
              <Image
                source={{ uri: item.event.images[0] }}
                style={styles.eventImage}
                resizeMode="cover"
              />
            ) : null}
            <Text style={styles.eventTitle}>{item.event.title}</Text>
            <Text style={styles.eventMeta}>
              {item.event.date ? new Date(item.event.date).toLocaleDateString('pl-PL') : '—'} • {item.seats || 1} miejsca
            </Text>
            <Text style={styles.status}>
              {item.isPast ? 'Zrealizowane' : 'Zaplanowane'}
            </Text>
            <Text
              style={styles.link}
              onPress={() => navigation.navigate('EventDetails', { eventId: item.event._id || item.event.id })}
            >
              Zobacz szczegóły
            </Text>
          </View>
        )}
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={<Text style={styles.empty}>Brak aktywnych rezerwacji.</Text>}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing || isFetchingEvents || isFetchingBookings}
            onRefresh={onRefresh}
          />
        }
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
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 16,
  },
  listContent: {
    paddingBottom: 24,
    paddingHorizontal: 20,
  },
  bookingCard: {
    padding: 18,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 16,
  },
  eventImage: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    marginBottom: 12,
    backgroundColor: Colors.border,
  },
  bookingCardPast: {
    backgroundColor: '#EFF0F3',
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  eventMeta: {
    color: Colors.textSecondary,
    marginTop: 4,
  },
  status: {
    marginTop: 8,
    fontWeight: '600',
    color: Colors.primary,
  },
  link: {
    marginTop: 12,
    color: Colors.accent,
    fontWeight: '600',
  },
  favoriteBlock: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  sectionHint: {
    color: Colors.textSecondary,
    fontSize: 12,
  },
  smallCard: {
    padding: 12,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    marginRight: 12,
  },
  smallCardTitle: {
    fontWeight: '600',
  },
  smallCardMeta: {
    color: Colors.textSecondary,
    fontSize: 13,
  },
  empty: {
    textAlign: 'center',
    color: Colors.textSecondary,
    marginTop: 32,
  },
});

export default BookingScreen;

