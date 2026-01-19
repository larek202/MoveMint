import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import TextInputField from '../../components/Forms/TextInputField';
import { Colors } from '../../styles/colors';
import { useRegisterOrganizerMutation } from '../../features/organizer/api';
import { updateUser } from '../../features/auth';

const OrganizerRegistrationScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [registerOrganizer, { isLoading }] = useRegisterOrganizerMutation();

  const handleSubmit = async () => {
    // Walidacja
    if (!name.trim()) {
      Alert.alert('Błąd', 'Wpisz nazwę organizacji');
      return;
    }

    try {
      const result = await registerOrganizer({
        name: name.trim(),
        description: description.trim(),
        contactEmail: contactEmail.trim() || undefined,
        contactPhone: contactPhone.trim() || undefined,
        website: website.trim() || undefined,
      }).unwrap();

      // Aktualizujemy rolę użytkownika w Redux
      dispatch(updateUser({
        role: 'organizer',
      }));

      Alert.alert('Sukces', 'Rejestracja organizatora zakończona powodzeniem!', [
        {
          text: 'OK',
          onPress: () => navigation.popToTop(),
        },
      ]);
    } catch (error) {
      console.error('Organizer registration error:', error);
      const errorMessage = error.data?.error || error.message || 'Błąd podczas rejestracji organizatora';
      Alert.alert('Błąd', errorMessage);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled={false}
        removeClippedSubviews={false}
      >
        <View key="scroll-content-wrapper">
          <Text style={styles.title}>Zostań organizatorem</Text>
          <Text style={styles.subtitle}>
            Wprowadź podstawowe dane organizacji i zacznij udostępniać swoje wydarzenia.
          </Text>

          <View style={styles.form}>
            <TextInputField
              key="name"
              label="Nazwa organizacji *"
              placeholder="np. Klub Wspinaczy"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
            />
            <TextInputField
              key="description"
              label="Opis"
              placeholder="Krótki opis twojej działalności"
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />
            <TextInputField
              key="contactEmail"
              label="Email kontaktowy"
              placeholder="kontakt@example.com"
              value={contactEmail}
              onChangeText={setContactEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <TextInputField
              key="contactPhone"
              label="Telefon kontaktowy"
              placeholder="+48 123 456 789"
              value={contactPhone}
              onChangeText={setContactPhone}
              keyboardType="phone-pad"
            />
            <TextInputField
              key="website"
              label="Strona internetowa"
              placeholder="https://example.com"
              value={website}
              onChangeText={setWebsite}
              keyboardType="url"
              autoCapitalize="none"
            />
          </View>

          <TouchableOpacity
            style={[styles.submitButton, isLoading && styles.buttonDisabled]}
            onPress={handleSubmit}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color={Colors.surface} />
            ) : (
              <Text style={styles.submitText}>Wyślij zgłoszenie</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  subtitle: {
    color: Colors.textSecondary,
    marginBottom: 24,
    lineHeight: 20,
  },
  form: {
    marginBottom: 24,
  },
  submitButton: {
    marginTop: 16,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: Colors.surface,
    fontWeight: '700',
    fontSize: 16,
  },
});

export default OrganizerRegistrationScreen;

