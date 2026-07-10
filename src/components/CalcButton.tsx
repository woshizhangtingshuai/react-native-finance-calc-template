import React from 'react'
import { Pressable, Text, StyleSheet } from 'react-native'

interface Props {
  title: string
  subtitle?: string
  icon: string
  color: string
  onPress: () => void
}

export default function CalcButton({ title, subtitle, icon, color, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { borderLeftColor: color, opacity: pressed ? 0.85 : 1 },
      ]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </Pressable>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#f0f6ff',
    borderRadius: 12,
    padding: 10,
    borderLeftWidth: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.04,
    shadowRadius: 4,
    elevation: 1.5,
    flex: 1,
    minHeight: 58,
  },
  icon: {
    fontSize: 22,
    marginBottom: 2,
  },
  title: {
    fontSize: 12.5,
    fontWeight: '700',
    color: '#1a1a2e',
    marginBottom: 0,
  },
  subtitle: {
    fontSize: 10,
    color: '#888',
    lineHeight: 12,
  },
})
