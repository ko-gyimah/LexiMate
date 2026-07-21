import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HapticTab } from '@/components/haptic-tab';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { Colors, Radius } from '@/constants/theme';

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarActiveTintColor: Colors.dark.tabIconSelected,
        tabBarInactiveTintColor: Colors.dark.tabIconDefault,
        tabBarShowLabel: true,
        tabBarLabelStyle: styles.label,
        tabBarItemStyle: styles.item,
        tabBarStyle: [styles.bar, { bottom: insets.bottom + 14 }],
        tabBarBackground: () => (
          <View style={styles.barBackground}>
            <BlurView intensity={70} tint="dark" style={StyleSheet.absoluteFill} />
            <View style={styles.barTint} />
          </View>
        ),
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="house.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'History',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="clock.fill" color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color }) => <IconSymbol size={24} name="person.fill" color={color} />,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 20,
    right: 20,
    height: 64,
    borderRadius: Radius.xl,
    borderTopWidth: 0,
    borderWidth: 1,
    borderColor: Colors.dark.border,
    overflow: 'hidden',
    elevation: 0,
    // react-navigation adds `paddingBottom: insets.bottom` for the bottom tab bar by
    // default (to dodge the home indicator/nav bar). We already float the whole pill
    // above that safe area via the `bottom` offset below, so cancel it out here -
    // otherwise it eats into this fixed height and clips the icon/label at the bottom.
    paddingBottom: 0,
    paddingTop: 0,
  },
  barBackground: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  barTint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(11,15,26,0.6)',
  },
  item: {
    paddingTop: 10,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    marginTop: 2,
  },
});
