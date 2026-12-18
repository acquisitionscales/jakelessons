import type { BottomTabBarProps } from "expo-router/js-tabs";
import { SymbolView } from "expo-symbols";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated from "react-native-reanimated";

const icons = {
  index: { ios: "house", android: "home", web: "home" },
  learn: { ios: "book", android: "menu_book", web: "menu_book" },
  "ai-teacher": { ios: "sparkle", android: "auto_awesome", web: "auto_awesome" },
  chat: { ios: "bubble.left", android: "chat_bubble", web: "chat_bubble" },
  profile: { ios: "person", android: "person", web: "person" },
} as const;

export function BottomTabBar({ state, descriptors, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const { index, routes } = state;
  return (
    <View style={{
      backgroundColor: index === 0 ? "#FEF8F4" : "#F8F9FF",
      paddingBottom: Math.max(insets.bottom, 8),
      paddingLeft: insets.left + 8,
      paddingRight: insets.right + 8,
    }}>
      <View style={styles.bar} accessibilityRole="tablist">
        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            left: 0, top: 4,
            width: `${100 / routes.length}%`,
            alignItems: "center",
            transform: [{ translateX: `${index * 100}%` }],
            transitionProperty: "transform",
            transitionDuration: 200,
            transitionTimingFunction: "ease-out",
          }}
        >
          <View style={styles.circle} />
        </Animated.View>
        {routes.map((route, i) => {
          const selected = i === index;
          const title = descriptors[route.key].options.title ?? route.name;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={title}
              accessibilityState={{ selected }}
              style={styles.tab}
              onPress={() => {
                const event = emitter.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
                if (!selected && !event.defaultPrevented) navigateToTab(route.key);
              }}
              onLongPress={() => emitter.emit({ type: "tabLongPress", target: route.key })}
            >
              <View style={styles.icon}>
                <SymbolView
                  name={icons[route.name as keyof typeof icons]}
                  tintColor={selected ? "#552AFF" : "#292C59"}
                  size={23}
                />
              </View>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                style={[styles.label, selected && styles.activeLabel]}
              >
                {title}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 32,
    boxShadow: "0px 3px 14px rgba(30, 20, 80, 0.08)",
  },
  circle: {
    width: 72,
    height: 54,
    borderRadius: 16,
    backgroundColor: "#EBE4FF",
  },
  tab: { flex: 1, height: 62, alignItems: "center", paddingTop: 4 },
  icon: { height: 36, justifyContent: "center" },
  label: { fontFamily: "Poppins-Medium", fontSize: 11, color: "#050A3E" },
  activeLabel: { color: "#552AFF" },
});
