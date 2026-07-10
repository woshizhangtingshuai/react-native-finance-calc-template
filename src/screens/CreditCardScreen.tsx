import React, { useState, useRef, useLayoutEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet } from 'react-native';
import PremiumLock from '../components/PremiumLock';
import ResultCard from '../components/ResultCard'
import BackgroundFinance from '../components/BackgroundFinance';
import ExportPDFButton from '../components/ExportPDFButton';
import { useLanguage } from '../i18n/LanguageContext';

// IRR 法求真实月利率
function realMonthlyRate(principal: number, months: number, monthlyPayment: number): number {
  let r = 0.01; // initial guess 1%
  for (let iter = 0; iter < 50; iter++) {
    let pv = 0;
    for (let t = 1; t <= months; t++) {
      pv += monthlyPayment / Math.pow(1 + r, t);
    }
    const diff = pv - principal;
    if (Math.abs(diff) < 0.01) break;
    // Newton step: derivative = sum(-t * pmt / (1+r)^(t+1))
    let deriv = 0;
    for (let t = 1; t <= months; t++) {
      deriv += -t * monthlyPayment / Math.pow(1 + r, t + 1);
    }
    r -= diff / deriv;
  }
  return r;
}

function fm(n: number): string { return '¥' + n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

const T = {
  title: { zh: '信用卡分期真实利率', en: 'Credit Card Real APR' },
  amount: { zh: '分期金额 (¥)', en: 'Installment Amount (¥)' },
  feeRate: { zh: '每期手续费率 (%)', en: 'Per-Period Fee Rate (%)' },
  feeHelp: { zh: '银行说的"每期手续费0.6%"就填0.6', en: 'If bank says "0.6% per month", enter 0.6' },
  months: { zh: '分期期数', en: 'Number of Months' },
  calcBtn: { zh: '计算真实利率', en: 'Calculate Real APR' },
  realApr: { zh: '实际年化利率 (IRR法)', en: 'Effective Annual Rate (IRR)' },
  nominalApr: { zh: '银行声称的年化利率', en: 'Bank-Claimed Nominal APR' },
  monthlyPayment: { zh: '每月还款', en: 'Monthly Payment' },
  totalFee: { zh: '总手续费', en: 'Total Fees' },
  principal: { zh: '分期本金', en: 'Principal' },
  insight: { zh: '💡 银行告诉你每期手续费率 {feeRate}%，听起来很低。\n但实际上你每个月都在还本金，却一直按全额付手续费——\n真实年化利率高达 {realApr}%，是声称利率的 {ratio} 倍！', en: '💡 The bank says {feeRate}% fee per period, sounds low.\nBut you pay fees on the FULL amount every month even as you pay down principal.\nReal effective annual rate is {realApr}%, {ratio}x the claimed rate!' },
};

export default function CreditCardScreen({ navigation }: { navigation: any }) {
  const { lang } = useLanguage();
  useLayoutEffect(() => { navigation.setOptions({ title: T.title[lang] }); }, [lang, navigation]);

  const [amount, setAmount] = useState('');
  const [feeRate, setFeeRate] = useState('');
  const [months, setMonths] = useState('');
  const [result, setResult] = useState<{ realApr: number; nominalApr: number; monthly: number; totalFee: number; ratio: number } | null>(null);
  const calcRef = useRef(false);

  const calculate = () => {
    if (calcRef.current) return; calcRef.current = true;
    const p = parseFloat(amount) || 0;
    const f = parseFloat(feeRate) || 0;
    const m = parseInt(months) || 0;
    if (p <= 0 || m <= 0) { calcRef.current = false; return; }
    const monthlyPrincipal = p / m;
    const monthlyFee = p * (f / 100);
    const monthlyPayment = monthlyPrincipal + monthlyFee;
    const totalFee = monthlyFee * m;

    // Real monthly rate via IRR
    const realMonthly = realMonthlyRate(p, m, monthlyPayment);
    const realApr = (Math.pow(1 + realMonthly, 12) - 1) * 100;
    // Nominal APR = monthly fee rate * 12
    const nominalApr = f * 12;

    setResult({
      realApr: Math.round(realApr * 100) / 100,
      nominalApr: Math.round(nominalApr * 100) / 100,
      monthly: Math.round(monthlyPayment * 100) / 100,
      totalFee: Math.round(totalFee * 100) / 100,
      ratio: Math.round((realApr / nominalApr) * 10) / 10,
    });
    calcRef.current = false;
  };

  return (
    <PremiumLock>
      <ScrollView style={s.body} contentContainerStyle={s.cont} keyboardShouldPersistTaps="handled">
      <BackgroundFinance />
        <View style={s.row}><Text style={s.l}>{T.amount[lang]}</Text><TextInput placeholderTextColor="#d0d0d0" style={s.inp} value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder="10000" /></View>
        <View style={s.row}>
          <Text style={s.l}>{T.feeRate[lang]}</Text>
          <TextInput placeholderTextColor="#d0d0d0" style={s.inp} value={feeRate} onChangeText={setFeeRate} keyboardType="decimal-pad" placeholder="0.6" />
        </View>
        <Text style={s.hint}>{T.feeHelp[lang]}</Text>
        <View style={s.row}><Text style={s.l}>{T.months[lang]}</Text><TextInput placeholderTextColor="#d0d0d0" style={s.inp} value={months} onChangeText={setMonths} keyboardType="number-pad" placeholder="12" /></View>

        <Pressable style={s.btn} onPress={calculate}><Text style={s.bt}>{T.calcBtn[lang]}</Text></Pressable>

        {result && (
          <View style={{ marginTop: 16 }}>
            <ResultCard label={T.realApr[lang]} value={`${result.realApr}%`} color="#e74c3c" highlighted />
            <ResultCard label={T.nominalApr[lang]} value={`${result.nominalApr}%`} color="#888" />
            <ResultCard label={T.monthlyPayment[lang]} value={fm(result.monthly)} color="#2563eb" />
            <ResultCard label={T.totalFee[lang]} value={fm(result.totalFee)} color="#e74c3c" />
            <View style={s.insightBox}>
              <Text style={s.insightText}>
                {T.insight[lang]
                  .replace('{feeRate}', feeRate)
                  .replace('{realApr}', result.realApr.toFixed(1))
                  .replace('{ratio}', result.ratio.toString())}
              </Text>
            </View>

            <ExportPDFButton
              title={T.title[lang]}
              inputs={[
                { label: T.amount[lang], value: parseFloat(amount).toLocaleString() },
                { label: T.feeRate[lang], value: feeRate + '%' },
                { label: T.months[lang], value: months + ' ' + (lang === 'zh' ? '期' : 'mo') },
              ]}
              sections={[{
                title: (lang === 'zh' ? '计算结果' : 'Results'),
                rows: [
                  { label: T.realApr[lang], value: result.realApr + '%' },
                  { label: T.nominalApr[lang], value: result.nominalApr + '%' },
                  { label: T.monthlyPayment[lang], value: fm(result.monthly) },
                  { label: T.totalFee[lang], value: fm(result.totalFee) },
                ],
              }]}
              lang={lang}
            />
          </View>
        )}
      </ScrollView>
    </PremiumLock>
  );
}
const s = StyleSheet.create({
  body: { flex: 1, backgroundColor: '#f8f9fa' }, cont: { padding: 20, paddingBottom: 50 },
  row: { marginBottom: 14 }, l: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6 },
  inp: { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, borderWidth: 1, borderColor: '#e0e0e0' },
  hint: { fontSize: 11, color: '#aaa', marginTop: -10, marginBottom: 14 },
  btn: { backgroundColor: '#FF8C42', paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 6 },
  bt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  insightBox: { marginTop: 16, backgroundColor: '#FFF5E8', borderRadius: 12, padding: 16, borderLeftWidth: 4, borderLeftColor: '#e74c3c' },
  insightText: { fontSize: 13, color: '#555', lineHeight: 22 },
});
