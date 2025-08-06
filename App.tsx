import React from 'react';
import {Provider} from 'react-redux';
import {persistStore} from 'redux-persist';
import {PersistGate} from 'redux-persist/integration/react';

import {store} from '@/store/store';
import MainStack from '@/navigations/Main';
import {StatusBar} from 'react-native';
import {GestureHandlerRootView} from 'react-native-gesture-handler';

const persist = persistStore(store);

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <Provider store={store}>
        <PersistGate loading={null} persistor={persist}>
          <StatusBar translucent backgroundColor={'transparent'} />
          <MainStack />
        </PersistGate>
      </Provider>
    </GestureHandlerRootView>
  );
}
