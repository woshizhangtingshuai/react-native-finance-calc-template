import React, { useState, useRef, useLayoutEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Dimensions } from 'react-native';
import { BarChart } from 'react-native-chart-kit';
import { calculateLoanPayment, calculateTotalInterest } from '../utils/calculations';
import ResultCard from '../components/ResultCard'
import BackgroundFinance from '../components/BackgroundFinance'
import ExportPDFButton from '../components/ExportPDFButton';
import PremiumLock from '../components/PremiumLock';
import { useLanguage } from '../i18n/LanguageContext';
import { translations, t } from '../i18n/translations';
import { saveToHistory } from '../utils/historyHelper';

const screenW = Dimensions.get('window').width;

function fm(n: number): string { return n.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }

export default function LoanCompareScreen({ navigation }: { navigation: any }) {
  const { lang } = useLanguage();
  useLayoutEffect(() => { navigation.setOptions({ title: t(translations.premium.loanCompare.title, lang) }); }, [lang, navigation]);

  const [principal, setPrincipal] = useState('');
  const [rate1, setRate1] = useState('');
  const [rate2, setRate2] = useState('');
  const [months, setMonths] = useState('');
  const [results, setResults] = useState<{ payment: number; totalInterest: number; totalPayment: number; label: string }[] | null>(null);
  const [error, setError] = useState('');
  const calcRef = useRef(false);

  const calculate = () => {
    if (calcRef.current) return; calcRef.current = true; setError(''); setResults(null);
    try {
      const p = parseFloat(principal) || 0; const r1 = parseFloat(rate1) || 0; const r2 = parseFloat(rate2) || 0; const m = parseInt(months) || 0;
      if (p <= 0 || m <= 0) { setError('请填写正确数值'); return; }
      const plan1 = { payment: calculateLoanPayment(p, r1, m), totalInterest: calculateTotalInterest(p, r1, m), totalPayment: 0, label: `${t(translations.home.premiumFeatures[0].name, lang)} (${rate1}%)` };
      const plan2 = { payment: calculateLoanPayment(p, r2, m), totalInterest: calculateTotalInterest(p, r2, m), totalPayment: 0, label: `${t(translations.home.premiumFeatures[0].name, lang)} (${rate2}%)` };
      plan1.totalPayment = plan1.payment * m; plan2.totalPayment = plan2.payment * m;
      const monthlyPrincipal = p / m; let epInterest = 0;
      for (let i = 0; i < m; i++) { epInterest += (p - monthlyPrincipal * i) * (r1 / 100 / 12); }
      const epLabel = lang === 'zh' ? '等额本金' : 'Equal Principal';
      const plan3 = { payment: monthlyPrincipal + (p * (r1 / 100 / 12)), totalInterest: epInterest, totalPayment: p + epInterest, label: `${epLabel} (${rate1}%)` };
      setResults([plan1, plan2, plan3]);
      saveToHistory('LoanCompare', '贷款对比', `最低利息方案: ${[plan1,plan2,plan3].reduce((a:any,b:any)=>a.totalInterest<b.totalInterest?a:b).label}`, { principal, rate1, rate2, months });
    } catch (e: any) { setError(e.message || '计算错误'); } finally { calcRef.current = false; }
  };

  const P = translations.premium.loanCompare;
  return (
    <PremiumLock>
      <KeyboardAvoidingView style={st.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={st.body} contentContainerStyle={st.cont} keyboardShouldPersistTaps="handled">
      <BackgroundFinance />
          <View style={st.inputRow}><Text style={st.label}>{t(P.principal, lang)}</Text><TextInput placeholderTextColor="#d0d0d0" style={st.inp} value={principal} onChangeText={setPrincipal} keyboardType="decimal-pad" placeholder="1000000" /></View>
          <View style={st.inputRow}><Text style={st.label}>{t(P.rateA, lang)}</Text><TextInput placeholderTextColor="#d0d0d0" style={st.inp} value={rate1} onChangeText={setRate1} keyboardType="decimal-pad" placeholder="4.2" /></View>
          <View style={st.inputRow}><Text style={st.label}>{t(P.rateB, lang)}</Text><TextInput placeholderTextColor="#d0d0d0" style={st.inp} value={rate2} onChangeText={setRate2} keyboardType="decimal-pad" placeholder="3.1" /></View>
          <View style={st.inputRow}><Text style={st.label}>{t(P.months, lang)}</Text><TextInput placeholderTextColor="#d0d0d0" style={st.inp} value={months} onChangeText={setMonths} keyboardType="number-pad" placeholder="360" /></View>
          <Pressable style={st.btn} onPress={calculate}><Text style={st.btnText}>{t(P.calcBtn, lang)}</Text></Pressable>
          {error ? <Text style={st.err}>{error}</Text> : null}
          {results && (
            <View style={st.resultSection}>
              <Text style={st.winner}>{t(P.bestInterest, lang)}：{results.reduce((a, b) => a.totalInterest < b.totalInterest ? a : b).label}</Text>

              {/* 柱状图 — 月供对比 */}
              <View style={st.chartWrap}>
                <Text style={st.chartTitle}>📊 {lang === 'zh' ? '月供对比' : 'Monthly Payment'}</Text>
                <BarChart
                  data={{
                    labels: results.map(r => ((r.label.includes('等额本金')||r.label.includes('Equal Principal')) ? `${lang==='zh'?'等额本金':'Equal Principal'} ${rate1}%` : r.label.includes(rate2) ? `${lang==='zh'?'方案B':'Plan B'} ${rate2}%` : `${lang==='zh'?'方案A':'Plan A'} ${rate1}%`)),
                    datasets: [{ data: results.map(r => Math.round(r.payment)) }],
                  }}
                  width={screenW - 60}
                  height={180}
                  yAxisLabel="¥"
                  yAxisSuffix=""
                  chartConfig={{
                    backgroundColor: '#fff', backgroundGradientFrom: '#fff', backgroundGradientTo: '#FFF5F0',
                    decimalPlaces: 0, color: (opacity = 1) => `rgba(255,140,66,${opacity})`,
                    labelColor: () => '#999', barPercentage: 0.5, propsForLabels: { fontSize: 10 },
                  }}
                  style={st.chart} fromZero showValuesOnTopOfBars
                />
                <Text style={st.chartLegend}>🟠 {lang === 'zh' ? '月供（元）' : 'Monthly (¥)'}</Text>
              </View>

              {/* 柱状图 — 总利息对比 */}
              <View style={st.chartWrap}>
                <Text style={st.chartTitle}>📊 {lang === 'zh' ? '总利息对比' : 'Total Interest'}</Text>
                <BarChart
                  data={{
                    labels: results.map(r => ((r.label.includes('等额本金')||r.label.includes('Equal Principal')) ? `${lang==='zh'?'等额本金':'Equal Principal'} ${rate1}%` : r.label.includes(rate2) ? `${lang==='zh'?'方案B':'Plan B'} ${rate2}%` : `${lang==='zh'?'方案A':'Plan A'} ${rate1}%`)),
                    datasets: [{ data: results.map(r => Math.round(r.totalInterest / 10000)) }],
                  }}
                  width={screenW - 60}
                  height={180}
                  yAxisLabel=""
                  yAxisSuffix={lang === 'zh' ? '万' : 'w'}
                  chartConfig={{
                    backgroundColor: '#fff', backgroundGradientFrom: '#fff', backgroundGradientTo: '#FFF5F0',
                    decimalPlaces: 0, color: (opacity = 1) => `rgba(220,38,38,${opacity})`,
                    labelColor: () => '#999', barPercentage: 0.5, propsForLabels: { fontSize: 10 },
                  }}
                  style={st.chart} fromZero showValuesOnTopOfBars
                />
                <Text style={st.chartLegend}>🔴 {lang === 'zh' ? '总利息（万元）' : 'Interest (10k ¥)'}</Text>
              </View>

              {/* 柱状图 — 总还款对比 */}
              <View style={st.chartWrap}>
                <Text style={st.chartTitle}>📊 {lang === 'zh' ? '总还款对比' : 'Total Payment'}</Text>
                <BarChart
                  data={{
                    labels: results.map(r => ((r.label.includes('等额本金')||r.label.includes('Equal Principal')) ? `${lang==='zh'?'等额本金':'Equal Principal'} ${rate1}%` : r.label.includes(rate2) ? `${lang==='zh'?'方案B':'Plan B'} ${rate2}%` : `${lang==='zh'?'方案A':'Plan A'} ${rate1}%`)),
                    datasets: [{ data: results.map(r => Math.round(r.totalPayment / 10000)) }],
                  }}
                  width={screenW - 60}
                  height={180}
                  yAxisLabel=""
                  yAxisSuffix={lang === 'zh' ? '万' : 'w'}
                  chartConfig={{
                    backgroundColor: '#fff', backgroundGradientFrom: '#fff', backgroundGradientTo: '#FFF5F0',
                    decimalPlaces: 0, color: (opacity = 1) => `rgba(37,99,235,${opacity})`,
                    labelColor: () => '#999', barPercentage: 0.5, propsForLabels: { fontSize: 10 },
                  }}
                  style={st.chart} fromZero showValuesOnTopOfBars
                />
                <Text style={st.chartLegend}>🔵 {lang === 'zh' ? '总还款（万元）' : 'Total (10k ¥)'}</Text>
              </View>

              {results.map((r, i) => (
                <View key={i} style={{ marginBottom: 12 }}>
                  <ResultCard label={`${r.label} · ${t(P.monthly, lang)}`} value={fm(r.payment)} color="#2563eb" />
                  <ResultCard label={`${r.label} · ${t(P.totalInterest, lang)}`} value={fm(r.totalInterest)} color="#e74c3c" />
                  <ResultCard label={`${r.label} · ${t(P.totalPayment, lang)}`} value={fm(r.totalPayment)} color="#333" />
                </View>
              ))}
              <ExportPDFButton
                title={t(translations.home.premiumFeatures[0].name, lang)}
                inputs={[{ label: t(P.principal, lang), value: parseFloat(principal).toLocaleString() }, { label: t(P.rateA, lang), value: rate1 + '%' }, { label: t(P.rateB, lang), value: rate2 + '%' }, { label: t(P.months, lang), value: months + ' ' + (lang === 'zh' ? '个月' : 'mo') }]}
                charts={[
                  { type: 'bar' as const, labels: results.map((r: any) => ((r.label.includes('等额本金')||r.label.includes('Equal Principal')) ? `${lang==='zh'?'等额本金':'Equal Principal'} ${rate1}%` : r.label.includes(rate2) ? `${lang==='zh'?'方案B':'Plan B'} ${rate2}%` : `${lang==='zh'?'方案A':'Plan A'} ${rate1}%`)),
                    datasets: [{ label: lang === 'zh' ? '总利息(万)' : 'Interest(10k)', data: results.map((r: any) => Math.round(r.totalInterest / 10000)), color: '#e74c3c' },
                               { label: lang === 'zh' ? '总还款(万)' : 'Total(10k)', data: results.map((r: any) => Math.round(r.totalPayment / 10000)), color: '#3498db' }],
                    yLabel: lang === 'zh' ? '单位：万元' : 'Unit: 10k ¥' },
                ]}
                sections={[
                  {
                    title: '📋 ' + (lang === 'zh' ? '逐项对比详情' : 'Detailed Comparison'),
                    rows: results.flatMap((r: any) => [
                      { label: `${r.label} · ${t(P.monthly, lang)}`, value: fm(r.payment) },
                      { label: `${r.label} · ${t(P.totalInterest, lang)}`, value: fm(r.totalInterest) },
                      { label: `${r.label} · ${t(P.totalPayment, lang)}`, value: fm(r.totalPayment) },
                    ]),
                  },
                ]}
                note={lang === 'zh'
                  ? `💡 最省利息方案：${results.reduce((a:any,b:any)=>a.totalInterest<b.totalInterest?a:b).label}。利率从 ${rate1}% 降到 ${rate2}% 可省约 ${fm(Math.abs(results[0]?.totalInterest - results[1]?.totalInterest || 0))}。等额本金比等额本息首月多还 ${fm(Math.abs(results[0]?.payment - results[2]?.payment || 0))}，但总利息更少。`
                  : `💡 Best: ${results.reduce((a:any,b:any)=>a.totalInterest<b.totalInterest?a:b).label}. Lowering rate from ${rate1}% to ${rate2}% saves ~${fm(Math.abs(results[0]?.totalInterest - results[1]?.totalInterest || 0))}.`
                }
                lang={lang}
              />
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </PremiumLock>
  );
}

const st = StyleSheet.create({
  flex: { flex: 1 }, body: { flex: 1, backgroundColor: '#f8f9fa' }, cont: { padding: 20, paddingBottom: 50 },
  inputRow: { marginBottom: 14 }, label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6 },
  inp: { backgroundColor: '#fff', borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, borderWidth: 1, borderColor: '#e0e0e0' },
  btn: { backgroundColor: '#FF8C42', paddingVertical: 15, borderRadius: 12, alignItems: 'center', marginTop: 10 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' }, err: { color: '#e74c3c', textAlign: 'center', marginTop: 12 },
  resultSection: { marginTop: 20 }, winner: { fontSize: 14, fontWeight: '700', color: '#27ae60', textAlign: 'center', marginBottom: 12 },
  chartWrap: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 16 },
  chartTitle: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 8 },
  chart: { borderRadius: 8, marginLeft: -8 },
  chartLegend: { textAlign: 'center', fontSize: 11, color: '#999', marginTop: 6 },
});
