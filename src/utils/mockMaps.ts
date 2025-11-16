// Mock module for react-native-maps to prevent crashes
// This file should be removed if react-native-maps is properly installed

export default {
  MapView: () => null,
  Marker: () => null,
  PROVIDER_GOOGLE: 'google',
  PROVIDER_DEFAULT: 'default',
};

