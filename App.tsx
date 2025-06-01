import React from "react";
import { Provider } from "react-redux";
import { persistStore } from "redux-persist";
import { PersistGate } from "redux-persist/integration/react";

import { store } from "@/store/store";
import MainStack from "@/navigations/Main";
import { ImageBackground, SafeAreaView, StatusBar } from "react-native";

const persist = persistStore(store);

export default function RootLayout() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persist}>
        <StatusBar translucent backgroundColor={'transparent'} />
        <MainStack />
      </PersistGate>
    </Provider>
  );
}
