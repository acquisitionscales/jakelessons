import { Text, View } from "react-native";

export function TabPlaceholder({ title }: { title: string }) {
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: "#F8F9FF" }}>
      <Text accessibilityRole="header" style={{ fontFamily: "Poppins-Bold", fontSize: 24, color: "#050A3E" }}>
        {title}
      </Text>
    </View>
  );
}
