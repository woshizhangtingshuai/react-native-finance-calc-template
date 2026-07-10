import React, { useState, useRef, useLayoutEffect } from 'react'
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native'
import { calculateBondPrice } from '../utils/calculations'
import ResultCard from '../components/ResultCard'
import BackgroundFinance from '../components/BackgroundFinance'
import LockedPDFButton from '../components/LockedPDFButton'
import { useLanguage } from '../i18n/LanguageContext'
import { translations, t } from '../i18n/translations'
import { onCalculationSuccess } from '../utils/reviewHelper'
import { saveToHistory } from '../utils/historyHelper'

function fm(n: number): string { return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }

export default function BondScreen({ navigation, route }: { navigation: any; route?: any }) {
  const { lang } = useLanguage()
  const init = route?.params || {}

  useLayoutEffect(() => {
    navigation.setOptions({ title: t(translations.calculators.bond.title, lang) })
  }, [lang, navigation])

  const [faceValue, setFaceValue] = useState('')
  const [couponRate, setCouponRate] = useState('')
  const [ytm, setYtm] = useState('')
  const [years, setYears] = useState('')
  const [frequency, setFrequency] = useState('')
  const [result, setResult] = useState<{
    price: number
    premium: string
    annualCoupon: number
    totalReturn: number
  } | null>(null)
  const [error, setError] = useState('')
  const calculating = useRef(false)

  const calculate = () => {
    if (calculating.current) return
    calculating.current = true
    setError('')
    setResult(null)
    try {
      const fv = parseFloat(faceValue) || 0
      const cr = parseFloat(couponRate) || 0
      const y = parseFloat(ytm) || 0
      const yr = parseFloat(years) || 0
      const freq = parseInt(frequency) || 1
      if (fv <= 0) { setError(t(translations.bond.fillFaceValue, lang)); return }
      if (yr <= 0) { setError(t(translations.bond.fillYears, lang)); return }

      const price = calculateBondPrice(fv, cr, y, yr, freq)
      const annualCoupon = fv * (cr / 100)
      const totalCoupons = annualCoupon * yr
      const totalReturn = totalCoupons + (fv - price)

      let premiumLabel: string
      if (price > fv) {
        premiumLabel = t(translations.bond.premium, lang)
      } else if (price < fv) {
        premiumLabel = t(translations.bond.discount, lang)
      } else {
        premiumLabel = t(translations.bond.atPar, lang)
      }

      setResult({
        price,
        premium: premiumLabel,
        annualCoupon,
        totalReturn,
      })
      onCalculationSuccess()
      saveToHistory('Bond', '债券定价', `价格=${fm(price)} 状态=${premiumLabel}`, { faceValue, couponRate, ytm, years })
    } catch (e: any) {
      setError(e.message || t(translations.common.errorDefault, lang))
    } finally {
      calculating.current = false
    }
  }

  const fields = [
    { label: t(translations.bond.faceValue, lang), hint: undefined, ph: '1000', value: faceValue, set: setFaceValue },
    { label: t(translations.bond.couponRate, lang), hint: undefined, ph: '5', value: couponRate, set: setCouponRate },
    { label: t(translations.bond.ytm, lang), hint: undefined, ph: '4', value: ytm, set: setYtm },
    { label: t(translations.bond.yearsToMaturity, lang), hint: undefined, ph: '10', value: years, set: setYears },
    { label: t(translations.bond.frequency, lang), hint: t(translations.bond.frequencyHint, lang), ph: '2', value: frequency, set: setFrequency },
  ]

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
      <BackgroundFinance />
        <Text style={styles.sectionTitle}>{t(translations.bond.bondParams, lang)}</Text>

        {fields.map((f, i) => (
          <View style={styles.inputGroup} key={i}>
            <Text style={styles.label}>{f.label}</Text>
            {f.hint && <Text style={styles.hint}>{f.hint}</Text>}
            <TextInput placeholderTextColor="#d0d0d0" style={styles.input} value={f.value} onChangeText={f.set} keyboardType="decimal-pad" placeholder={f.ph} />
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
              <ResultCard label={t(translations.bond.bondPrice, lang)} value={fm(result.price)} color="#dc2626" highlighted />
              <View style={{ width: 12 }} />
              <ResultCard label={t(translations.bond.annualCoupon, lang)} value={fm(result.annualCoupon)} color="#2563eb" />
            </View>
            <View style={[styles.resultRow, { marginTop: 10 }]}>
              <ResultCard label={t(translations.bond.totalReturn, lang)} value={fm(result.totalReturn)} color="#059669" />
              <View style={{ width: 12 }} />
              <ResultCard label={t(translations.bond.status, lang)} value={result.premium} color="#d97706" subtitle={result.premium} />
            </View>
            <LockedPDFButton title={t(translations.calculators.bond.title, lang)} inputs={[{ label: t(translations.bond.faceValue, lang), value: parseFloat(faceValue).toLocaleString() }, { label: t(translations.bond.couponRate, lang), value: couponRate + '%' }, { label: t(translations.bond.ytm, lang), value: ytm + '%' }, { label: t(translations.bond.yearsToMaturity, lang), value: years + ' ' + (lang === 'zh' ? '年' : 'yr') }]} sections={[{ title: '✅ ' + (lang === 'zh' ? '计算结果' : 'Results'), rows: [{ label: t(translations.bond.bondPrice, lang), value: fm(result.price) }, { label: lang === 'zh' ? '票息收入' : 'Coupon', value: fm(result.annualCoupon) }, { label: t(translations.bond.totalReturn, lang), value: fm(result.totalReturn) }] }]} lang={lang} />
          </View>
        )}

        <View style={styles.infoBox}>
          <Text style={styles.infoTitle}>{t(translations.bond.infoTitle, lang)}</Text>
          <Text style={styles.infoText}>{t(translations.bond.infoLine1, lang)}</Text>
          <Text style={styles.infoText}>{t(translations.bond.infoLine2, lang)}</Text>
          <Text style={styles.infoText}>{t(translations.bond.infoLine3, lang)}</Text>
        </View>

        <Text style={styles.formula}>{t(translations.bond.formula, lang)}</Text>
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
  button: { backgroundColor: '#dc2626', borderRadius: 14, padding: 16, alignItems: 'center', marginTop: 8, shadowColor: '#dc2626', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  buttonText: { color: '#fff', fontSize: 17, fontWeight: '700' },
  results: { marginTop: 24 },
  resultRow: { flexDirection: 'row' },
  infoBox: { marginTop: 24, backgroundColor: '#fefce8', borderRadius: 12, padding: 16, borderWidth: 1, borderColor: '#fde68a' },
  infoTitle: { fontWeight: '700', color: '#92400e', marginBottom: 8, fontSize: 14 },
  infoText: { fontSize: 13, color: '#78350f', lineHeight: 22 },
  formula: { marginTop: 24, textAlign: 'center', color: '#ccc', fontSize: 12 },
  errorBox: { marginTop: 16, backgroundColor: '#fef2f2', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#fecaca' },
  errorText: { color: '#dc2626', fontSize: 13, textAlign: 'center', fontWeight: '500' },
})
