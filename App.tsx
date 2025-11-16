import React from 'react';
import {Provider} from 'react-redux';
import {persistStore} from 'redux-persist';
import {PersistGate} from 'redux-persist/integration/react';

import {store} from '@/store/store';
import MainStack from '@/navigations/Main';
import {StatusBar, Text, View, StyleSheet} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';

const persist = persistStore(store);

// Custom toast config only for API errors to show full details without truncation
const toastConfig = {
  error: ({text1, text2}: any) => (
    <View style={styles.errorToast}>
      <View style={styles.errorBorder} />
      <View style={styles.errorContent}>
        <Text style={styles.errorTitle}>
          {text1}
        </Text>
        {text2 && (
          <Text style={styles.errorMessage}>
            {text2}
          </Text>
        )}
      </View>
    </View>
  ),
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persist}>
          <StatusBar translucent backgroundColor={'transparent'} />
          <MainStack />
          <Toast config={toastConfig} />
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  errorToast: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    marginHorizontal: 16,
    minWidth: 300,
    maxWidth: '90%',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    flexDirection: 'row',
    overflow: 'hidden',
  },
  errorBorder: {
    width: 4,
    backgroundColor: '#EF4444',
  },
  errorContent: {
    flex: 1,
    padding: 16,
  },
  errorTitle: {
    color: '#1F2937',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  errorMessage: {
    color: '#6B7280',
    fontSize: 13,
    lineHeight: 18,
  },
});
