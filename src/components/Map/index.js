import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../styles/colors';

const MapPlaceholder = ({ children }) => (
  <View style={styles.placeholder}>
    <View style={styles.gridRow} />
    <View style={styles.gridRow} />
    <View style={styles.gridRow} />
    <Text style={styles.label}>Mapa będzie tutaj (podłącz MapView)</Text>
    {children}
  </View>
);

const styles = StyleSheet.create({
  placeholder: {
    flex: 1,
    backgroundColor: '#e5e7eb',
    position: 'relative',
  },
  gridRow: {
    flex: 1,
    borderBottomWidth: 1,
    borderColor: '#d1d5db',
  },
  label: {
    position: 'absolute',
    top: '50%',
    left: 20,
    right: 20,
    textAlign: 'center',
    color: Colors.textSecondary,
    fontWeight: '700',
  },
});

export default MapPlaceholder;










