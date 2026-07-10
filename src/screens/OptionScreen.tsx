import React, { useState, useRef, useLayoutEffect } from 'react'
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { calculateBlackScholes } from '../utils/calculations'
import ResultCard from '../components/ResultCard'
import BackgroundFinance from '../components/BackgroundFinance'
import LockedPDFButton from '../components/LockedPDFButton'
import { useLanguage } from '../i18n/LanguageContext'
import { translations, t } from '../i18n/translations'
import { onCalculationSuccess } from '../utils/reviewHelper'
import { saveToHistory } from '../utils/historyHelper'

export default function OptionScreen({ navigation, route }: { navigation: any; route?: any }) {
  const { lang } = useLanguage()
  const init = route?.params || {}

  useLayoutEffect(() => {
    navigation.setOptions({ title: t(translations.calculators.option.title, lang) })
  }, [lang, navigation])

  const [spot, setSpot] = useState(init.spot || '')
  const [strike, setStrike] = useState(init.strike || '')
  const [time, setTime] = useState(init.time || '')
  const [riskFree, setRiskFree] = useState(init.riskFree || '')
  const [volatility, setVolatility] = useState(init.volatility || '')
  const [result, setResult] = useState<ReturnType<typeof calculateBlackScholes> | null>(null)
  const [error, setError] = useState('')
  const calculating = useRef(false)

  const calculate = () => {
    if (calculating.current) return
    calculating.current = true
    setError('')
    setResult(null)
    try {
      const sv = parseFloat(spot) || 0
      const kv = parseFloat(strike) || 0
      const tv = parseFloat(time) || 0
      const rv = parseFloat(riskFree) || 0
      const vv = parseFloat(volatility) || 0
      if (sv <= 0) { setError(t(translations.option.fillSpot, lang)); return }
      if (kv <= 0) { setError(t(translations.option.fillStrike, lang)); return }
      if (tv <= 0) { setError(t(translations.option.fillTime, lang)); return }
      const r = calculateBlackScholes(sv, kv, tv, rv, vv)
      setResult(r)
      onCalculationSuccess()
      saveToHistory('Option', '期权定价', `Call=${r.call} Put=${r.put}`, { spot, strike, time, riskFree, volatility })
    } catch (e: any) {
      setError(e.message || t(translations.common.errorDefault, lang))
    } finally {
      calculating.current = false
    }
  }

  const fields = [
    { label: t(translations.option.spotPrice, lang), hint: undefined, placeholder: '100', value: spot, set: setSpot },
    { label: t(translations.option.strikePrice, lang), hint: undefined, placeholder: '100', value: strike, set: setStrike },
    { label: t(translations.option.timeToExpiry, lang), hint: t(translations.option.timeHint, lang), placeholder: '0.5', value: time, set: setTime },
    { label: t(translations.option.riskFreeRate, lang), hint: t(translations.option.riskFreeHint, lang), placeholder: '3', value: riskFree, set: setRiskFree },
    { label: t(translations.option.volatility, lang), hint: t(translations.option.volatilityHint, lang), placeholder: '25', value: volatility, set: setVolatility },
  ]

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <BackgroundFinance />
        <Text style={styles.sectionTitle}>{t(translations.option.optionParams, lang)}</Text>

        {fields.map((f, i) => (
          <View style={styles.inputGroup} key={i}>
            <Text style={styles.label}>{f.label}</Text>
            {f.hint && <Text style={styles.hint}>{f.hint}</Text>}
            <TextInput placeholder={f.placeholder || f.label} placeholderTextColor="#d0d0d0" style={styles.input} value={f.value} onChangeText={f.set} keyboardType="decimal-pad" />
          </View>
        ))}

        <Pressable onPress={calculate} style={styles.button}>
          <Text style={styles.buttonText}>{t(translations.common.calculate, lang)}</Text>
        </Pressable>
        {error !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {result && (
          <View style={styles.results}>
            <Text style={styles.sectionTitle}>{t(translations.common.results, lang)}</Text>
            <View style={styles.resultRow}>
              <ResultCard label={t(translations.option.callLabel, lang)} value={result.call} color="#059669" highlighted />
              <View style={{ width: 12 }} />
              <ResultCard label={t(translations.option.putLabel, lang)} value={result.put} color="#dc2626" highlighted />
            </View>
            <View style={[styles.resultRow, { marginTop: 10 }]}>
              <ResultCard label="d₁" value={result.d1} color="#7c3aed" />
              <View style={{ width: 12 }} />
              <ResultCard label="d₂" value={result.d2} color="#7c3aed" />
            </View>
            <LockedPDFButton title={t(translations.calculators.option.title, lang)} inputs={[{ label: t(translations.option.spotPrice, lang), value: spot }, { label: t(translations.option.strikePrice, lang), value: strike }, { label: t(translations.option.timeToExpiry, lang), value: time + ' ' + (lang === 'zh' ? '年' : 'yr') }, { label: t(translations.option.riskFreeRate, lang), value: riskFree + '%' }, { label: t(translations.option.volatility, lang), value: volatility + '%' }]} sections={[{ title: '✅ ' + (lang === 'zh' ? '计算结果' : 'Results'), rows: [{ label: t(translations.option.callLabel, lang), value: String(result.call) }, { label: t(translations.option.putLabel, lang), value: String(result.put) }, { label: 'd₁', value: String(result.d1) }, { label: 'd₂', value: String(result.d2) }] }]} lang={lang} />
          </View>
        )}

        <Text style={styles.formula}>
          {t(translations.option.formula, lang)}
        </Text>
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
  label: { fontSize: 13, fontWeight: '600', color: '#555', marginBottom: 2 },
  hint: { fontSize: 11, color: '#aaa', marginBottom: 6 },
  input: { backgroundColor: '#fff', borderRadius: 12, padding: 14, fontSize: 16, borderWidth: 1, borderColor: '#e5e7eb', color: '#1a1a2e' },
  button: { backgroundColor: '#d97706', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8, shadowColor: '#d97706', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  results: { marginTop: 24 },
  resultRow: { flexDirection: 'row' },
  formula: { marginTop: 30, textAlign: 'center', color: '#ccc', fontSize: 12, lineHeight: 18 },
  errorBox: { marginTop: 16, backgroundColor: '#fef2f2', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#fecaca' },
  errorText: { color: '#dc2626', fontSize: 13, textAlign: 'center', fontWeight: '500' },
})
