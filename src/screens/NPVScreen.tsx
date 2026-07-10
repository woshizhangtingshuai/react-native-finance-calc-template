import React, { useState, useRef, useLayoutEffect } from 'react'
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { calculateNPV, calculateIRR } from '../utils/calculations'
import ResultCard from '../components/ResultCard'
import BackgroundFinance from '../components/BackgroundFinance'
import LockedPDFButton from '../components/LockedPDFButton'
import { useLanguage } from '../i18n/LanguageContext'
import { translations, t } from '../i18n/translations'
import { onCalculationSuccess } from '../utils/reviewHelper'
import { saveToHistory } from '../utils/historyHelper'

function fm(n: number): string { return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }

export default function NPVScreen({ navigation, route }: { navigation: any; route?: any }) {
  const { lang } = useLanguage()
  const init = route?.params || {}

  useLayoutEffect(() => {
    navigation.setOptions({ title: t(translations.calculators.npv.title, lang) })
  }, [lang, navigation])

  const [initialInvestment, setInitialInvestment] = useState(init.initialInvestment || '')
  const [rate, setRate] = useState(init.rate || '')
  const [cashFlows, setCashFlows] = useState(init.cashFlows || '')
  const [results, setResults] = useState<{ npv: number; irr: number } | null>(null)
  const [error, setError] = useState('')
  const calculating = useRef(false)

  const calculate = () => {
    if (calculating.current) return
    calculating.current = true
    setError('')
    setResults(null)
    try {
      const invest = parseFloat(initialInvestment) || 0
      const r = parseFloat(rate) || 0
      const cfs = cashFlows.split(',').map((s: string) => parseFloat(s.trim())).filter((n: number) => !isNaN(n))

      if (cfs.length === 0) { setError(t(translations.npv.noCashFlows, lang)); return }
      if (cfs.length > 50) { setError(t(translations.npv.tooManyCashFlows, lang)); return }

      const npv = calculateNPV(cfs, r, invest)
      const irr = calculateIRR(cfs, invest)
      setResults({ npv, irr })
      onCalculationSuccess()
      saveToHistory('NPV', `NPV/IRR`, `NPV=${fm(npv)} IRR=${irr.toFixed(2)}%`, { initialInvestment, rate, cashFlows })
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
        <Text style={styles.sectionTitle}>{t(translations.common.inputParams, lang)}</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t(translations.npv.initialInvestment, lang)}</Text>
          <TextInput
            style={styles.input}
            value={initialInvestment}
            onChangeText={setInitialInvestment}
            keyboardType="decimal-pad"
            placeholder="10000"
            placeholderTextColor="#d0d0d0"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t(translations.npv.discountRate, lang)}</Text>
          <TextInput
            style={styles.input}
            value={rate}
            onChangeText={setRate}
            keyboardType="decimal-pad"
            placeholder="10"
            placeholderTextColor="#d0d0d0"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t(translations.npv.cashFlows, lang)}</Text>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={cashFlows}
            onChangeText={setCashFlows}
            placeholder="3000, 4000, 5000, 6000"
            placeholderTextColor="#d0d0d0"
            multiline
          />
          <Text style={styles.commaHint}>{t(translations.npv.cashFlowsHint, lang)}</Text>
        </View>

        <Pressable onPress={calculate} style={styles.button}>
          <Text style={styles.buttonText}>{t(translations.common.calculate, lang)}</Text>
        </Pressable>

        {error !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {results !== null && (
          <View style={styles.results}>
            <Text style={styles.sectionTitle}>{t(translations.common.results, lang)}</Text>
            <View style={styles.resultRow}>
              <ResultCard
                label={t(translations.npv.npvLabel, lang)}
                value={fm(results.npv)}
                color={results.npv > 0 ? '#059669' : '#dc2626'}
                highlighted
              />
              <View style={{ width: 12 }} />
              <ResultCard
                label={t(translations.npv.irrLabel, lang)}
                value={`${results.irr.toFixed(4)}%`}
                color="#2563eb"
                highlighted
              />
            </View>
            <Text style={styles.hint}>
              {results.npv > 0
                ? t(translations.npv.npvPositive, lang)
                : t(translations.npv.npvNegative, lang)}
            </Text>
            <LockedPDFButton
              title={t(translations.calculators.npv.title, lang)}
              inputs={[
                { label: t(translations.npv.initialInvestment, lang), value: parseFloat(initialInvestment).toLocaleString() },
                { label: t(translations.npv.discountRate, lang), value: rate + '%' },
                { label: t(translations.npv.cashFlows, lang), value: cashFlows },
              ]}
              sections={[{ title: '✅ ' + (lang === 'zh' ? '计算结果' : 'Results'), rows: [
                { label: t(translations.npv.npvLabel, lang), value: fm(results.npv) },
                { label: t(translations.npv.irrLabel, lang), value: results.irr.toFixed(4) + '%' },
              ]}]}
              lang={lang}
            />
          </View>
        )}

        <Text style={styles.formula}>
          {t(translations.npv.formula, lang)}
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
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  label: { fontSize: 13, fontWeight: '600', color: '#555' },
  input: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    color: '#1a1a2e',
  },
  multiline: { minHeight: 60, textAlignVertical: 'top' },
  button: {
    backgroundColor: '#2563eb',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  results: { marginTop: 24 },
  resultRow: { flexDirection: 'row' },
  hint: {
    marginTop: 12,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
  },
  commaHint: {
    marginTop: 4,
    fontSize: 11,
    color: '#f97316',
  },
  formula: {
    marginTop: 30,
    textAlign: 'center',
    color: '#ccc',
    fontSize: 12,
  },
  errorBox: {
    marginTop: 16,
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#fecaca',
  },
  errorText: {
    color: '#dc2626',
    fontSize: 13,
    textAlign: 'center',
    fontWeight: '500',
  },
})
