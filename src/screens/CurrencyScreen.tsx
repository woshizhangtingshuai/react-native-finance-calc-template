import React, { useState, useRef, useLayoutEffect } from 'react';
import { View, Text, TextInput, ScrollView, StyleSheet, Pressable } from 'react-native';
import PremiumLock from '../components/PremiumLock';
import ResultCard from '../components/ResultCard'
import BackgroundFinance from '../components/BackgroundFinance';
import { useLanguage } from '../i18n/LanguageContext';
import { translations, t } from '../i18n/translations';

type CurrencyInfo = { code: string; name: string; symbol: string; rate: number }; // rate = how many CNY per 1 unit

const CURRENCIES: CurrencyInfo[] = [
  { code: 'CNY', name: '人民币',       symbol: '¥',   rate: 1 },
  { code: 'USD', name: '美元',         symbol: '$',   rate: 0.138 },
  { code: 'EUR', name: '欧元',         symbol: '€',   rate: 0.127 },
  { code: 'GBP', name: '英镑',         symbol: '£',   rate: 0.109 },
  { code: 'JPY', name: '日元',         symbol: '¥',   rate: 20.85 },
  { code: 'KRW', name: '韩元',         symbol: '₩',   rate: 182.5 },
  { code: 'HKD', name: '港币',         symbol: 'HK$', rate: 1.08 },
  { code: 'AUD', name: '澳元',         symbol: 'A$',  rate: 0.208 },
  { code: 'SGD', name: '新加坡元',     symbol: 'S$',  rate: 0.185 },
  { code: 'THB', name: '泰铢',         symbol: '฿',   rate: 4.95 },
];

export default function CurrencyScreen({ navigation }: { navigation: any }) {
  const { lang } = useLanguage();
  useLayoutEffect(() => { navigation.setOptions({ title: t(translations.home.premiumFeatures[3].name, lang) }); }, [lang, navigation]);

  const [values, setValues] = useState<string[]>(CURRENCIES.map(() => ''));
  const activeIdx = useRef<number | null>(null);

  const handleChange = (index: number, text: string) => {
    // Allow only digits and one decimal point
    const cleaned = text.replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1');
    const newValues = [...values];
    newValues[index] = cleaned;
    activeIdx.current = index;

    const num = parseFloat(cleaned);
    if (!isNaN(num) && num > 0) {
      // Convert to CNY base, then to all other currencies
      const baseCNY = num / CURRENCIES[index].rate;
      CURRENCIES.forEach((c, i) => {
        if (i !== index) {
          const converted = baseCNY * c.rate;
          // JPY and KRW: no decimals
          const decimals = ['JPY', 'KRW'].includes(c.code) ? 0 : 2;
          newValues[i] = converted.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
        }
      });
    }
    setValues(newValues);
  };

  const note = translations.premium.currency;

  return (
    <PremiumLock>
      <ScrollView style={s.body} contentContainerStyle={s.cont} keyboardShouldPersistTaps="handled">
      <BackgroundFinance />
        <Text style={s.title}>{lang === 'zh' ? '💱 多币种换算' : '💱 Multi-Currency'}</Text>
        <Text style={s.sub}>{lang === 'zh' ? '在任意币种输入金额，其余九个自动换算' : 'Enter any currency, others auto-convert'}</Text>

        {CURRENCIES.map((cur, i) => (
          <View key={cur.code} style={s.row}>
            <View style={s.labelWrap}>
              <Text style={s.symbol}>{cur.symbol}</Text>
              <Text style={s.code}>{cur.code}</Text>
              <Text style={s.name}>{cur.name}</Text>
            </View>
            <TextInput
              style={[s.inp, activeIdx.current === i && s.inpActive]}
              value={values[i]}
              onChangeText={(t) => handleChange(i, t)}
              keyboardType="decimal-pad"
              placeholder={lang === 'zh' ? '输入金额' : 'Enter amount'}
              placeholderTextColor="#ccc"
            />
          </View>
        ))}

        <Pressable style={s.resetBtn} onPress={() => { setValues(CURRENCIES.map(() => '')); activeIdx.current = null; }}>
          <Text style={s.resetText}>🔄 {lang === 'zh' ? '重置' : 'Reset'}</Text>
        </Pressable>
        <Text style={s.note}>{t(note.note, lang)}</Text>
      </ScrollView>
    </PremiumLock>
  );
}
const s = StyleSheet.create({
  body: { flex: 1, backgroundColor: '#f8f9fa' }, cont: { padding: 20, paddingBottom: 50 },
  title: { fontSize: 18, fontWeight: '700', color: '#1a1a2e', marginBottom: 4 },
  sub: { fontSize: 13, color: '#888', marginBottom: 20 },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  labelWrap: { width: 120, flexDirection: 'row', alignItems: 'center' },
  symbol: { fontSize: 16, fontWeight: '700', color: '#FF8C42', width: 30 },
  code: { fontSize: 13, fontWeight: '600', color: '#333', width: 44 },
  name: { fontSize: 12, color: '#888' },
  inp: { flex: 1, backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, borderWidth: 1, borderColor: '#e0e0e0', color: '#333', textAlign: 'right' },
  inpActive: { borderColor: '#FF8C42', backgroundColor: '#FFF5F0' },
  note: { textAlign: 'center', color: '#aaa', fontSize: 11, marginTop: 12 },
  resetBtn: { marginTop: 16, paddingVertical: 12, borderRadius: 10, backgroundColor: '#f0f0f0', alignItems: 'center' },
  resetText: { color: '#888', fontSize: 13, fontWeight: '600' },
});
