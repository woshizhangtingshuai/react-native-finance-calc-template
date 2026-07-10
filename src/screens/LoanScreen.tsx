import React, { useState, useRef, useLayoutEffect } from 'react'
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { calculateLoanPayment, calculateTotalInterest, generateAmortizationSchedule } from '../utils/calculations'
import ResultCard from '../components/ResultCard'
import BackgroundFinance from '../components/BackgroundFinance'
import LockedPDFButton from '../components/LockedPDFButton'
import { useLanguage } from '../i18n/LanguageContext'
import { translations, t } from '../i18n/translations'
import { onCalculationSuccess } from '../utils/reviewHelper'
import { saveToHistory } from '../utils/historyHelper'

function fm(n: number): string { return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }

export default function LoanScreen({ navigation, route }: { navigation: any; route?: any }) {
  const { lang } = useLanguage()
  const init = route?.params || {}

  useLayoutEffect(() => {
    navigation.setOptions({ title: t(translations.calculators.loan.title, lang) })
  }, [lang, navigation])

  const [principal, setPrincipal] = useState(init.principal || '')
  const [rate, setRate] = useState(init.rate || '')
  const [months, setMonths] = useState(init.months || '')
  const [results, setResults] = useState<{
    payment: number
    totalInterest: number
    totalPayment: number
    schedule: ReturnType<typeof generateAmortizationSchedule> | null
  } | null>(null)
  const [showSchedule, setShowSchedule] = useState(false)
  const [error, setError] = useState('')
  const calculating = useRef(false)

  const calculate = () => {
    if (calculating.current) return
    calculating.current = true
    setError('')
    setResults(null)
    try {
      const p = parseFloat(principal) || 0
      const r = parseFloat(rate) || 0
      const m = parseInt(months) || 0
      if (p <= 0) { setError(t(translations.loan.fillPrincipal, lang)); return }
      if (m <= 0) { setError(t(translations.loan.fillMonths, lang)); return }

      const payment = calculateLoanPayment(p, r, m)
      const totalInterest = calculateTotalInterest(p, r, m)
      const schedule = generateAmortizationSchedule(p, r, m)
      setResults({ payment, totalInterest, totalPayment: payment * m, schedule })
      setShowSchedule(false)
      onCalculationSuccess()
      saveToHistory('Loan', `贷款计算 ${p.toLocaleString()}`, `月供 ${fm(payment)} 总利息 ${fm(totalInterest)}`, { principal, rate, months })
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
        <Text style={styles.sectionTitle}>{t(translations.loan.loanParams, lang)}</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t(translations.loan.principal, lang)}</Text>
          <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={principal} onChangeText={setPrincipal} keyboardType="decimal-pad" placeholder="1000000" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t(translations.loan.annualRate, lang)}</Text>
          <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={rate} onChangeText={setRate} keyboardType="decimal-pad" placeholder="4.2" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t(translations.loan.months, lang)}</Text>
          <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={months} onChangeText={setMonths} keyboardType="number-pad" placeholder="360" />
        </View>

        <Pressable onPress={calculate} style={styles.button}>
          <Text style={styles.buttonText}>{t(translations.common.calculate, lang)}</Text>
        </Pressable>

        {error !== '' && (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {results && (
          <View style={styles.results}>
            <Text style={styles.sectionTitle}>{t(translations.loan.repaymentPlan, lang)}</Text>
            <View style={styles.resultGrid}>
              <View style={styles.resultRow}>
                <ResultCard label={t(translations.loan.payment, lang)} value={fm(results.payment)} color="#059669" highlighted />
                <View style={{ width: 10 }} />
                <ResultCard label={t(translations.loan.totalInterest, lang)} value={fm(results.totalInterest)} color="#dc2626" />
              </View>
              <View style={[styles.resultRow, { marginTop: 10 }]}>
                <ResultCard label={t(translations.loan.totalPayment, lang)} value={fm(results.totalPayment)} color="#2563eb" />
                <View style={{ width: 10 }} />
                <ResultCard label={t(translations.loan.interestRatio, lang)} value={`${((results.totalInterest / results.totalPayment) * 100).toFixed(1)}%`} color="#d97706" />
              </View>
            </View>

            <Pressable onPress={() => setShowSchedule(!showSchedule)} style={styles.toggleButton}>
              <Text style={styles.toggleText}>
                {showSchedule
                  ? t(translations.common.hideSchedule, lang)
                  : t(translations.common.showSchedule, lang)}
              </Text>
            </Pressable>

            {showSchedule && results.schedule && (
              <View style={styles.scheduleTable}>
                <View style={styles.tableHeader}>
                  <Text style={[styles.th, { flex: 1 }]}>{t(translations.loan.periodHeader, lang)}</Text>
                  <Text style={[styles.th, { flex: 1.5 }]}>{t(translations.loan.paymentHeader, lang)}</Text>
                  <Text style={[styles.th, { flex: 1.5 }]}>{t(translations.loan.principalHeader, lang)}</Text>
                  <Text style={[styles.th, { flex: 1.5 }]}>{t(translations.loan.interestHeader, lang)}</Text>
                  <Text style={[styles.th, { flex: 1.5 }]}>{t(translations.loan.balanceHeader, lang)}</Text>
                </View>
                {results.schedule.slice(0, 12).map((row) => (
                  <View key={row.period} style={styles.tableRow}>
                    <Text style={[styles.td, { flex: 1 }]}>{row.period}</Text>
                    <Text style={[styles.td, { flex: 1.8 }]}>{row.payment.toLocaleString()}</Text>
                    <Text style={[styles.td, { flex: 1.8 }]}>{row.principal.toLocaleString()}</Text>
                    <Text style={[styles.td, { flex: 1.8 }]}>{row.interest.toLocaleString()}</Text>
                    <Text style={[styles.td, { flex: 2 }]}>{row.balance.toLocaleString()}</Text>
                  </View>
                ))}
                {results.schedule.length > 12 && (
                  <Text style={styles.moreHint}>{t(translations.common.morePeriods, lang, results.schedule.length)}</Text>
                )}
              </View>
            )}
            <LockedPDFButton
              title={t(translations.calculators.loan.title, lang)}
              inputs={[
                { label: t(translations.loan.principal, lang), value: parseFloat(principal).toLocaleString() },
                { label: t(translations.loan.annualRate, lang), value: rate + '%' },
                { label: t(translations.loan.months, lang), value: months + ' ' + (lang === 'zh' ? '个月' : 'mo') },
              ]}
              sections={[{ title: '✅ ' + (lang === 'zh' ? '计算结果' : 'Results'), rows: [
                { label: t(translations.loan.payment, lang), value: fm(results.payment) },
                { label: t(translations.loan.totalInterest, lang), value: fm(results.totalInterest) },
                { label: t(translations.loan.totalPayment, lang), value: fm(results.totalPayment) },
              ]}]}
              lang={lang}
            />
          </View>
        )}

        <Text style={styles.formula}>{t(translations.loan.formula, lang)}</Text>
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
  input: { backgroundColor: '#fff', borderRadius: 12, padding: 14, fontSize: 16, borderWidth: 1, borderColor: '#e5e7eb', color: '#1a1a2e' },
  button: { backgroundColor: '#059669', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8, shadowColor: '#059669', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  results: { marginTop: 24 },
  resultGrid: {},
  resultRow: { flexDirection: 'row' },
  toggleButton: { marginTop: 16, padding: 12, backgroundColor: '#f0f5ff', borderRadius: 12, alignItems: 'center' },
  toggleText: { color: '#2563eb', fontSize: 14, fontWeight: '600' },
  scheduleTable: { marginTop: 12, backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden', borderWidth: 1, borderColor: '#e5e7eb' },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f8fafc', padding: 10, borderBottomWidth: 1, borderColor: '#e5e7eb' },
  th: { fontSize: 11, fontWeight: '700', color: '#555', textAlign: 'center' },
  tableRow: { flexDirection: 'row', padding: 8, borderBottomWidth: 1, borderColor: '#f1f5f9' },
  td: { fontSize: 11, color: '#333', textAlign: 'center' },
  moreHint: { textAlign: 'center', color: '#aaa', fontSize: 12, padding: 10 },
  formula: { marginTop: 30, textAlign: 'center', color: '#ccc', fontSize: 12 },
  errorBox: { marginTop: 16, backgroundColor: '#fef2f2', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#fecaca' },
  errorText: { color: '#dc2626', fontSize: 13, textAlign: 'center', fontWeight: '500' },
  exportBtn: { marginTop: 14, paddingVertical: 14, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#FF8C42', alignItems: 'center' },
  exportBtnText: { color: '#FF8C42', fontSize: 15, fontWeight: '700' },
})
