import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS } from '../../src/constants/theme';

// Layout das abas. O `title` de cada tela define o título do header e o rótulo da aba.
export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: COLORS.background },
        headerTintColor: COLORS.textPrimary,
        headerTitleStyle: { fontFamily: FONTS.titulo, fontSize: 22 },
        headerShadowVisible: false,
        tabBarActiveTintColor: COLORS.buttonPrimary,
        tabBarInactiveTintColor: COLORS.accentSecondary,
        tabBarStyle: { backgroundColor: COLORS.cardBackground, borderTopColor: COLORS.border },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Painel',
          tabBarIcon: ({ color, size }) => <Ionicons name="analytics-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="novo"
        options={{
          title: 'Novo Pão',
          tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="laboratorio"
        options={{
          title: 'Laboratório',
          tabBarIcon: ({ color, size }) => <Ionicons name="journal-outline" size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
