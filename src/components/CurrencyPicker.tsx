import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, Modal, ScrollView } from 'react-native';
import { CURRENCIES, useCurrency, type Currency } from '../store/CurrencyContext';

export default function CurrencyPicker() {
  const { currency, setCurrency } = useCurrency();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable style={s.trigger} onPress={() => setOpen(true)}>
        <Text style={s.triggerText}>{currency.symbol} {currency.code}</Text>
        <Text style={s.arrow}>▼</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade">
        <Pressable style={s.backdrop} onPress={() => setOpen(false)}>
          <View style={s.card} onStartShouldSetResponder={() => true}>
            <Text style={s.title}>选择货币</Text>
            <ScrollView style={s.list}>
              {CURRENCIES.map(c => (
                <Pressable
                  key={c.code}
                  style={[s.item, c.code === currency.code && s.active]}
                  onPress={() => { setCurrency(c); setOpen(false); }}
                >
                  <Text style={s.symbol}>{c.symbol}</Text>
                  <Text style={s.code}>{c.code}</Text>
                  <Text style={s.name}>{c.name}</Text>
                  {c.code === currency.code && <Text style={s.check}>✓</Text>}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const s = StyleSheet.create({
  trigger: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.15)', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, gap: 4 },
  triggerText: { color: '#fff', fontSize: 13, fontWeight: '600' },
  arrow: { color: '#fff', fontSize: 10 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#fff', borderRadius: 16, width: '80%', maxHeight: '70%', padding: 20 },
  title: { fontSize: 16, fontWeight: '700', color: '#333', marginBottom: 12, textAlign: 'center' },
  list: { maxHeight: 400 },
  item: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 8, borderBottomWidth: 1, borderBottomColor: '#f0f0f0', borderRadius: 8 },
  active: { backgroundColor: '#FFF5F0' },
  symbol: { fontSize: 18, width: 30 },
  code: { fontSize: 13, fontWeight: '600', color: '#333', width: 50 },
  name: { fontSize: 13, color: '#888', flex: 1 },
  check: { color: '#FF8C42', fontWeight: '700', fontSize: 16 },
});
