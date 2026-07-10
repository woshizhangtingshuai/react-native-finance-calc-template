import React, { useState, useRef, useLayoutEffect } from 'react'
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { calculateFV, calculateEAR, ruleOf72, calculateCAGR } from '../utils/calculations'
import ResultCard from '../components/ResultCard'
import BackgroundFinance from '../components/BackgroundFinance'
import LockedPDFButton from '../components/LockedPDFButton'
import { useLanguage } from '../i18n/LanguageContext'
import { translations, t } from '../i18n/translations'
import { onCalculationSuccess } from '../utils/reviewHelper'
import { saveToHistory } from '../utils/historyHelper'

function fm(n: number): string { return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }

export default function TVMScreen({ navigation, route }: { navigation: any; route?: any }) {
  const { lang } = useLanguage()
  const init = route?.params || {}

  useLayoutEffect(() => {
    navigation.setOptions({ title: t(translations.calculators.tvm.title, lang) })
  }, [lang, navigation])

  const [pv, setPv] = useState(init.pv || '')
  const [rate, setRate] = useState(init.rate || '')
  const [periods, setPeriods] = useState(init.periods || '')
  const [compound, setCompound] = useState(init.compound || '')
  const [fv, setFv] = useState('')
  const [ear, setEar] = useState<number | null>(null)
  const [doubling, setDoubling] = useState<number | null>(null)
  const [cagrStart, setCagrStart] = useState('')
  const [cagrEnd, setCagrEnd] = useState('')
  const [cagrYears, setCagrYears] = useState('')
  const [cagrResult, setCagrResult] = useState<number | null>(null)
  const [error, setError] = useState('')
  const calculating = useRef(false)

  const calculateAll = () => {
    if (calculating.current) return
    calculating.current = true
    setError('')
    setFv('')
    setEar(null)
    setDoubling(null)
    setCagrResult(null)
    try {
      const p = parseFloat(pv) || 0
      const r = parseFloat(rate) || 0
      const n = parseInt(periods) || 0
      const c = parseInt(compound) || 1

      if (p > 0 && r >= 0 && n > 0) {
        setFv(calculateFV(p, r, n, c).toFixed(2))
        if (r > 0) { setEar(calculateEAR(r, c)); setDoubling(ruleOf72(r)) }
      }

      const cs = parseFloat(cagrStart) || 0
      const ce = parseFloat(cagrEnd) || 0
      const cy = parseFloat(cagrYears) || 0
      if (cs > 0 && ce > 0 && cy > 0) {
        setCagrResult(calculateCAGR(cs, ce, cy))
      }
      onCalculationSuccess()
      saveToHistory('TVM', '时间价值', `FV=${fv || '—'}`, { pv, rate, periods, compound })
    } catch (e: any) {
      setError(e.message || t(translations.common.errorDefault, lang))
    } finally {
      calculating.current = false
    }
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <BackgroundFinance />
        <Text style={styles.sectionTitle}>{t(translations.tvm.fvPvTitle, lang)}</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t(translations.tvm.presentValue, lang)}</Text>
          <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={pv} onChangeText={setPv} keyboardType="decimal-pad" placeholder="100000" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t(translations.tvm.annualRate, lang)}</Text>
          <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={rate} onChangeText={setRate} keyboardType="decimal-pad" placeholder="5" />
        </View>

        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>{t(translations.tvm.periods, lang)}</Text>
            <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={periods} onChangeText={setPeriods} keyboardType="number-pad" placeholder="10" />
          </View>
          <View style={{ width: 12 }} />
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>{t(translations.tvm.compoundFreq, lang)}</Text>
            <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={compound} onChangeText={setCompound} keyboardType="number-pad" placeholder="1" />
          </View>
        </View>

        <Pressable onPress={calculateAll} style={styles.button}>
          <Text style={styles.buttonText}>{t(translations.common.calculate, lang)}</Text>
        </Pressable>
        {error !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {fv !== '' && (
          <View style={styles.results}>
            <Text style={styles.sectionTitle}>{t(translations.common.results, lang)}</Text>
            <View style={styles.resultRow}>
              <ResultCard label={t(translations.tvm.fvLabel, lang)} value={fm(parseFloat(fv))} color="#7c3aed" highlighted />
              <View style={{ width: 12 }} />
              <ResultCard label={t(translations.tvm.investmentReturn, lang)} value={fm(parseFloat(fv) - parseFloat(pv))} color="#059669" />
            </View>
            <View style={[styles.resultRow, { marginTop: 10 }]}>
              {ear !== null && <ResultCard label={t(translations.tvm.earLabel, lang)} value={`${ear.toFixed(4)}%`} color="#2563eb" />}
              <View style={{ width: 12 }} />
              {doubling !== null && <ResultCard label={t(translations.tvm.doublingLabel, lang)} value={`${doubling.toFixed(1)} ${lang === 'zh' ? '年' : 'yrs'}`} color="#d97706" subtitle={t(translations.tvm.doublingSubtitle, lang)} />}
            </View>
            <LockedPDFButton title={t(translations.calculators.tvm.title, lang)} inputs={[{ label: t(translations.tvm.presentValue, lang), value: parseFloat(pv).toLocaleString() }, { label: t(translations.tvm.annualRate, lang), value: rate + '%' }, { label: t(translations.tvm.periods, lang), value: periods }]} sections={[{ title: '✅ ' + (lang === 'zh' ? '计算结果' : 'Results'), rows: [{ label: t(translations.tvm.fvLabel, lang), value: fv ? fm(parseFloat(fv)) : '—' }, { label: t(translations.tvm.earLabel, lang), value: ear ? ear.toFixed(4) + '%' : '—' }, { label: t(translations.tvm.doublingLabel, lang), value: doubling ? doubling.toFixed(1) + ' ' + (lang === 'zh' ? '年' : 'yrs') : '—' }] }]} lang={lang} />
          </View>
        )}

        {/* CAGR Section */}
        <View style={styles.separator} />
        <Text style={styles.sectionTitle}>{t(translations.tvm.cagrTitle, lang)}</Text>

        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>{t(translations.tvm.beginValue, lang)}</Text>
            <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={cagrStart} onChangeText={setCagrStart} keyboardType="decimal-pad" placeholder="10000" />
          </View>
          <View style={{ width: 12 }} />
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>{t(translations.tvm.endValue, lang)}</Text>
            <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={cagrEnd} onChangeText={setCagrEnd} keyboardType="decimal-pad" placeholder="20000" />
          </View>
        </View>
        <View style={styles.row}>
          <View style={[styles.inputGroup, { flex: 1 }]}>
            <Text style={styles.label}>{t(translations.tvm.years, lang)}</Text>
            <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={cagrYears} onChangeText={setCagrYears} keyboardType="decimal-pad" placeholder="5" />
          </View>
          <View style={{ width: 12 }} />
          <View style={[styles.inputGroup, { flex: 1, justifyContent: 'flex-end' }]}>
            {cagrResult !== null && (
              <View style={styles.cagrBox}>
                <Text style={styles.cagrLabel}>CAGR</Text>
                <Text style={styles.cagrValue}>{cagrResult.toFixed(2)}%</Text>
              </View>
            )}
          </View>
        </View>

        <Text style={styles.formula}>{t(translations.tvm.formula, lang)}</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 60 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#1a1a2e', marginBottom: 12 },
  inputGroup: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 6 },
  input: { backgroundColor: '#fff', borderRadius: 12, padding: 14, fontSize: 16, borderWidth: 1, borderColor: '#e5e7eb', color: '#1a1a2e' },
  row: { flexDirection: 'row' },
  button: { backgroundColor: '#7c3aed', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8, shadowColor: '#7c3aed', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  results: { marginTop: 24 },
  resultRow: { flexDirection: 'row' },
  separator: { height: 1, backgroundColor: '#e5e7eb', marginVertical: 24 },
  cagrBox: { backgroundColor: '#f0f5ff', borderRadius: 12, padding: 14, alignItems: 'center', borderWidth: 1, borderColor: '#2563eb' },
  cagrLabel: { fontSize: 11, color: '#888' },
  cagrValue: { fontSize: 22, fontWeight: '800', color: '#2563eb' },
  formula: { marginTop: 24, textAlign: 'center', color: '#ccc', fontSize: 12, lineHeight: 18 },
  errorBox: { marginTop: 16, backgroundColor: '#fef2f2', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#fecaca' },
  errorText: { color: '#dc2626', fontSize: 13, textAlign: 'center', fontWeight: '500' },
})
