import { Text, View } from "react-native";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-white-page px-6">
      <Text
        accessibilityRole="header"
        className="h1 text-center text-navy-ink"
      >
        Welcome to Jakelessons
      </Text>
    </View>
  );
}
