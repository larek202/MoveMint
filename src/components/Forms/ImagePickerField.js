import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Alert,
  ScrollView,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../styles/colors';

const ImagePickerField = ({ label, images = [], onChange, maxImages = 10 }) => {
  const [selectedImages, setSelectedImages] = useState(images);

  // Sync internal state when parent updates images (e.g., editing existing event)
  useEffect(() => {
    setSelectedImages(images);
  }, [images]);

  const requestPermission = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(
        'Brak uprawnień',
        'Potrzebujemy dostępu do galerii, aby dodać zdjęcia.'
      );
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermission();
    if (!hasPermission) return;

    if (selectedImages.length >= maxImages) {
      Alert.alert('Limit', `Możesz dodać maksymalnie ${maxImages} zdjęć`);
      return;
    }

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets[0]) {
        const newImage = result.assets[0].uri;
        const updatedImages = [...selectedImages, newImage];
        setSelectedImages(updatedImages);
        onChange(updatedImages);
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Błąd', 'Nie udało się wybrać zdjęcia');
    }
  };

  const removeImage = (index) => {
    const updatedImages = selectedImages.filter((_, i) => i !== index);
    setSelectedImages(updatedImages);
    onChange(updatedImages);
  };

  return (
    <View style={styles.wrapper}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      
      <TouchableOpacity
        style={styles.addButton}
        onPress={pickImage}
        activeOpacity={0.7}
      >
        <Ionicons name="camera-outline" size={24} color={Colors.primary} />
        <Text style={styles.addButtonText}>
          {selectedImages.length > 0
            ? `Dodaj więcej (${selectedImages.length}/${maxImages})`
            : 'Dodaj zdjęcia'}
        </Text>
      </TouchableOpacity>

      {selectedImages.length > 0 && (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.imageContainer}
          contentContainerStyle={styles.imageList}
        >
          {selectedImages.map((uri, index) => (
            <View key={index} style={styles.imageWrapper}>
              <Image source={{ uri }} style={styles.image} />
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => removeImage(index)}
              >
                <Ionicons name="close-circle" size={24} color={Colors.accent} />
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: 16,
  },
  label: {
    color: Colors.textSecondary,
    marginBottom: 6,
    fontSize: 14,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    backgroundColor: Colors.surface,
  },
  addButtonText: {
    marginLeft: 8,
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 16,
  },
  imageContainer: {
    marginTop: 12,
  },
  imageList: {
    paddingRight: 16,
  },
  imageWrapper: {
    position: 'relative',
    marginRight: 12,
    paddingTop: 8,
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 12,
    backgroundColor: Colors.border,
  },
  removeButton: {
    position: 'absolute',
    top: -2,
    right: -6,
    backgroundColor: 'rgba(255, 255, 255)', // темный фон для читаемости
    borderRadius: 12,
    
    shadowColor: 'transparent',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
});

export default ImagePickerField;


