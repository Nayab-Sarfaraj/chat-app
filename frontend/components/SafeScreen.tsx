import React from "react";
import { View } from "react-native";
import {
    useSafeAreaInsets
} from "react-native-safe-area-context";
type SafeScreenProps = {
  children: React.ReactNode;
};
const SafeScreen: React.FC<SafeScreenProps> = ({ children }) => {
  const insert = useSafeAreaInsets();
  return <View style={{ paddingTop: insert.top, flex: 1 }}>{children}</View>;
};

export default SafeScreen;