import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

interface Props {
  label: string
  value: string | number
  color?: string
  subtitle?: string
  highlighted?: boolean
}

export default function ResultCard({
  label,
  value,
  color = '#2563eb',
  subtitle,
  highlighted,
}: Props) {
  return (
    <View style={[styles.card, highlighted && styles.highlighted]}>
      <Text style={styles.label}>{label}</Text>
      <Text style={[styles.value, { color }]}>{value}</Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    flex: 1,
    minWidth: 100,
  },
  highlighted: {
    borderColor: '#2563eb',
    backgroundColor: '#f0f5ff',
  },
  label: {
    fontSize: 12,
    color: '#888',
    marginBottom: 6,
    fontWeight: '500',
  },
  value: {
    fontSize: 22,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 11,
    color: '#aaa',
    marginTop: 4,
  },
})
