import React, { useState, useRef, useLayoutEffect } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, Dimensions } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import PremiumLock from '../components/PremiumLock';
import ResultCard from '../components/ResultCard'
import BackgroundFinance from '../components/BackgroundFinance';
import ExportPDFButton from '../components/ExportPDFButton';
import { useLanguage } from '../i18n/LanguageContext';
import { translations, t } from '../i18n/translations';
import { saveToHistory } from '../utils/historyHelper';

function fm(n: number): string { return n.toLocaleString('zh-CN', { maximumFractionDigits: 0 }); }

const screenWidth = Dimensions.get('window').width - 40;

export default function InvestSimScreen({ navigation }: { navigation: any }) {
  const { lang } = useLanguage();
  useLayoutEffect(() => { navigation.setOptions({ title: t(translations.home.premiumFeatures[1].name, lang) }); }, [lang, navigation]);
  const [monthly, setMonthly] = useState('');
  const [years, setYears] = useState('');
  const [rate, setRate] = useState('');
  const [result, setResult] = useState<{ total: number; principal: number; interest: number; chartData: { growth: number[]; principal: number[] } } | null>(null);
  const calcRef = useRef(false);

  const calculate = () => {
    if (calcRef.current) return; calcRef.current = true;
    const m = parseFloat(monthly) || 0; const y = parseInt(years) || 0; const r = parseFloat(rate) || 0;
    const months = y * 12; const mr = r / 100 / 12;
    let total = 0;
    const growth: number[] = [];
    const principal: number[] = [];
    for (let i = 0; i <= months; i++) {
      if (i > 0) total = (total + m) * (1 + mr);
      if (i === 0 || i % 12 === 0) {
        growth.push(Math.round(total));
        principal.push(Math.round(m * 12 * (i / 12)));
      }
    }
    const totalPrincipal = m * months;
    setResult({ total: Math.round(total), principal: totalPrincipal, interest: Math.round(total - totalPrincipal), chartData: { growth, principal } });
    saveToHistory('InvestSim', '投资模拟', `最终资产 ${fm(Math.round(total))}`, { monthly, years, rate });
    calcRef.current = false;
  };

  const P = translations.premium.invest;
  return (
    <PremiumLock>
      <ScrollView style={s.body} contentContainerStyle={s.cont}>
      <BackgroundFinance />
        <View style={s.row}><Text style={s.l}>{t(P.monthly, lang)}</Text><TextInput placeholderTextColor="#d0d0d0" style={s.inp} value={monthly} onChangeText={setMonthly} keyboardType="decimal-pad" placeholder="3000" /></View>
        <View style={s.row}><Text style={s.l}>{t(P.years, lang)}</Text><TextInput placeholderTextColor="#d0d0d0" style={s.inp} value={years} onChangeText={setYears} keyboardType="number-pad" placeholder="20" /></View>
        <View style={s.row}><Text style={s.l}>{t(P.rate, lang)}</Text><TextInput placeholderTextColor="#d0d0d0" style={s.inp} value={rate} onChangeText={setRate} keyboardType="decimal-pad" placeholder="8" /></View>
        <Pressable style={s.btn} onPress={calculate}><Text style={s.bt}>{t(P.calcBtn, lang)}</Text></Pressable>
        {result && (
          <View style={{ marginTop: 16 }}>
            <ResultCard label={t(P.principal, lang)} value={fm(result.principal)} color="#333" />
            <ResultCard label={t(P.interest, lang)} value={fm(result.interest)} color="#27ae60" />
            <ResultCard label={t(P.total, lang)} value={fm(result.total)} color="#FF8C42" highlighted />

            <View style={s.chartWrap}>
              <Text style={s.chartTitle}>📈 {lang === 'zh' ? '复利增长曲线（横轴：年，纵轴：元）' : 'Compound Growth (X: Year, Y: ¥)'}</Text>
              <LineChart
                data={{
                  labels: result.chartData.growth.map((_, i) => i % 5 === 0 ? (lang === 'zh' ? `${i}年` : `Y${i}`) : ''),
                  datasets: [
                    { data: result.chartData.growth, color: () => '#FF8C42', strokeWidth: 2.5 },
                    { data: result.chartData.principal, color: () => 'rgba(37,99,235,0.4)', strokeWidth: 1.5 },
                  ],
                  legend: [lang === 'zh' ? '复利总资产' : 'Compound Value', lang === 'zh' ? '投入本金' : 'Principal'],
                }}
                width={screenWidth}
                height={220}
                yAxisLabel=""
                yAxisSuffix=""
                chartConfig={{
                  backgroundColor: '#fff',
                  backgroundGradientFrom: '#fff',
                  backgroundGradientTo: '#FFF5F0',
                  decimalPlaces: 0,
                  color: (opacity = 1) => `rgba(0,0,0,${opacity})`,
                  labelColor: () => '#999',
                  propsForDots: { r: '1.5', strokeWidth: '1', stroke: '#FF8C42' },
                  propsForBackgroundLines: { strokeDasharray: '', stroke: '#f0f0f0' },
                }}
                bezier
                style={s.chart}
                renderDotContent={({ x, y, index }: any) => {
                  // Show label on every 5th data point
                  if (index % 5 !== 0) return null;
                  const val = result.chartData.growth[index];
                  return (
                    <View key={index} style={{ position: 'absolute', left: x - 28, top: y - 22 }}>
                      <Text style={{ fontSize: 8, color: '#FF8C42', fontWeight: '700', backgroundColor: 'rgba(255,255,255,0.8)', paddingHorizontal: 2, borderRadius: 2 }}>¥{Math.round(val / 10000)}万</Text>
                    </View>
                  );
                }}
                withInnerLines
                withVerticalLabels
              />
            </View>
            <View style={{ backgroundColor: '#FFF5E8', borderRadius: 10, padding: 10, marginTop: 12, borderLeftWidth: 3, borderLeftColor: '#FF8C42' }}>
              <Text style={{ fontSize: 11, color: '#888', lineHeight: 16 }}>
                {lang === 'zh'
                  ? '📌 本模拟采用"月初投入"方式（每月定投资金当月即开始计息）。若采用"月末投入"，到期总资产将略低于当前数值。两种方式均为行业常用假设，无对错之分。'
                  : 'Note: This simulation uses "beginning-of-month" contributions (each deposit earns interest in the same month). "End-of-month" would result in slightly lower totals. Both are standard industry assumptions.'}
              </Text>
            </View>
            <ExportPDFButton
              title={t(translations.home.premiumFeatures[1].name, lang)}
              inputs={[{ label: t(P.monthly, lang), value: monthly }, { label: t(P.years, lang), value: years + ' ' + (lang === 'zh' ? '年' : 'yr') }, { label: t(P.rate, lang), value: rate + '%' }]}
              charts={[{
                type: 'line' as const,
                labels: result.chartData.growth.map((_: number, i: number) => i % 5 === 0 ? `${i}${lang === 'zh' ? '年' : 'yr'}` : ''),
                datasets: [
                  { label: lang === 'zh' ? '复利总资产' : 'Compound Value', data: result.chartData.growth, color: '#FF8C42' },
                  { label: lang === 'zh' ? '投入本金' : 'Principal', data: result.chartData.principal, color: '#3498db' },
                ],
              }]}
              sections={[
                { title: '✅ ' + (lang === 'zh' ? '计算结果' : 'Results'), rows: [{ label: t(P.principal, lang), value: fm(result.principal) }, { label: t(P.interest, lang), value: fm(result.interest) }, { label: t(P.total, lang), value: fm(result.total) }] },
              ]}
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
  btn: { backgroundColor: '#FF8C42', paddingVertical: 15, borderRadius: 12, alignItems: 'center' }, bt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  chartWrap: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginTop: 16 },
  chartTitle: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 8 },
  chart: { borderRadius: 8, marginLeft: -8 },
});
