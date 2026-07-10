import React, { useState, useEffect, useLayoutEffect } from 'react';
import { View, Text, ScrollView, StyleSheet, Pressable } from 'react-native';
import PremiumLock from '../components/PremiumLock';
import { useLanguage } from '../i18n/LanguageContext';
import { translations, t } from '../i18n/translations';
import { loadHistory, clearHistory, type HistoryEntry } from '../utils/historyHelper';

export default function ExportPDFScreen({ navigation }: { navigation: any }) {
  const { lang } = useLanguage();
  useLayoutEffect(() => { navigation.setOptions({ title: lang === 'zh' ? '历史记录' : 'History' }); }, [lang, navigation]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  useEffect(() => { loadHistory().then(setHistory); }, []);

  const handleClear = async () => { await clearHistory(); setHistory([]); };

  return (
    <PremiumLock>
      <ScrollView style={s.body} contentContainerStyle={s.cont}>
        {history.length === 0 ? (
          <Text style={s.empty}>{lang === 'zh' ? '暂无计算记录。使用任意计算器后，结果会自动保存到这里。' : 'No history yet.'}</Text>
        ) : (
          <>
            {history.map((h, i) => (
              <Pressable key={i} style={s.card} onPress={() => navigation.navigate(h.screen, h.params || {})}>
                <Text style={s.date}>{h.date}</Text>
                <Text style={s.label}>{h.label}</Text>
                <Text style={s.result}>{h.result}</Text>
              </Pressable>
            ))}
            <Pressable style={s.clearBtn} onPress={handleClear}>
              <Text style={s.clearText}>{lang === 'zh' ? '清空记录' : 'Clear History'}</Text>
            </Pressable>
          </>
        )}
      </ScrollView>
    </PremiumLock>
  );
}
const s = StyleSheet.create({
  body: { flex: 1, backgroundColor: '#f8f9fa' }, cont: { padding: 20, paddingBottom: 50 },
  empty: { fontSize: 13, color: '#888', lineHeight: 20 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8, borderLeftWidth: 3, borderLeftColor: '#FF8C42' },
  date: { fontSize: 11, color: '#aaa', marginBottom: 4 },
  label: { fontSize: 13, fontWeight: '600', color: '#333', marginBottom: 2 },
  result: { fontSize: 15, fontWeight: '700', color: '#FF8C42' },
  clearBtn: { marginTop: 16, paddingVertical: 12, borderRadius: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e74c3c', alignItems: 'center' },
  clearText: { color: '#e74c3c', fontSize: 13, fontWeight: '600' },
});
