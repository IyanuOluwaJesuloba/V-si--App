import React from 'react';
import { Tabs } from 'expo-router';
import { VTabBar } from '../../src/components/layout/TabBar';

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <VTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="today" />
      <Tabs.Screen name="vision" />
      <Tabs.Screen name="goals" />
      <Tabs.Screen name="community" />
      <Tabs.Screen name="explore" />
    </Tabs>
  );
}


