import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { usePremium } from '../store/PremiumContext';
import { useLanguage } from '../i18n/LanguageContext';
import { useNavigation } from '@react-navigation/native';
import { purchaseProduct, restorePurchases } from '../utils/revenueCat';

const FEATURES = [
  { icon: '📊', name: { zh: '贷款多方案对比', en: 'Loan Comparison' }, desc: { zh: '等额本息/等额本金/组合贷，三种方案柱状图同时对比', en: 'Compare 3 loan plans with charts' } },
  { icon: '📈', name: { zh: '投资回报模拟', en: 'Investment Simulator' }, desc: { zh: '每月定投能滚到多少钱？复利曲线+本金对比', en: 'Compound growth with charts' } },
  { icon: '💳', name: { zh: '信用卡分期真实利率', en: 'Credit Card Real APR' }, desc: { zh: '银行不会告诉你的真实年化利率', en: 'The real APR hidden from you' } },
  { icon: '📋', name: { zh: '历史记录', en: 'History' }, desc: { zh: '每次计算结果自动存档，点击可跳回原计算页面', en: 'Auto-saved. Tap to reopen any calculation.' } },
  { icon: '📄', name: { zh: 'PDF 报告导出', en: 'PDF Export' }, desc: { zh: '所有计算器（含免费功能）均可一键导出完整PDF报告', en: 'Export PDF reports from ALL calculators, including free ones.' } },
  { icon: '🌍', name: { zh: '多币种实时换算', en: 'Multi-Currency' }, desc: { zh: '10种货币互算，输入任意一个其余自动换算', en: '10 currencies auto-convert' } },
];

export default function PaywallScreen() {
  const { unlock } = usePremium();
  const { lang } = useLanguage();
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);

  const handleBuy = async () => {
    setLoading(true);
    try {
      // Dev mode: bypass IAP for testing
      if (__DEV__) {
        unlock();
        Alert.alert(
          lang === 'zh' ? '已解锁' : 'Unlocked',
          lang === 'zh' ? '（开发模式）' : '(Dev mode)',
          [{ text: 'OK', onPress: () => navigation.goBack() }],
        );
        return;
      }
      // Production: real IAP via RevenueCat
      await purchaseProduct();
      await unlock();
      Alert.alert(
        lang === 'zh' ? '购买成功！' : 'Purchase Successful!',
        lang === 'zh' ? '已解锁所有高级功能，感谢支持！' : 'All premium features unlocked. Thank you!',
        [{ text: 'OK', onPress: () => navigation.goBack() }],
      );
    } catch (e: any) {
      if (e?.userCancelled || e?.message?.includes('cancel')) return;
      // RevenueCat native module removed to prevent iOS 26 crash — IAP pending SDK update
      Alert.alert(
        lang === 'zh' ? '暂时不可用' : 'Temporarily Unavailable',
        lang === 'zh' ? '内购功能正在维护中，将在下次更新后恢复。给您带来不便敬请谅解。' : 'In-app purchase is temporarily unavailable and will be restored in the next update. Sorry for the inconvenience.',
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRestore = async () => {
    setLoading(true);
    try {
      const restored = await restorePurchases();
      if (restored) {
        await unlock();
        Alert.alert(
          lang === 'zh' ? '已恢复' : 'Restored',
          lang === 'zh' ? '您的购买已恢复，所有功能已解锁。' : 'Your purchase has been restored.',
          [{ text: 'OK', onPress: () => navigation.goBack() }],
        );
      } else {
        Alert.alert(
          lang === 'zh' ? '未找到购买记录' : 'No Purchase Found',
          lang === 'zh' ? '未找到您的购买记录。如果您之前已购买，请确认使用的是同一个 Apple ID。' : 'No previous purchase found. Make sure you\'re using the same Apple ID.',
        );
      }
    } catch (e: any) {
      Alert.alert(
        lang === 'zh' ? '恢复失败' : 'Restore Failed',
        e?.message || (lang === 'zh' ? '请稍后重试' : 'Please try again later'),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={s.body} contentContainerStyle={s.cont}>
      <Text style={s.title}>{lang === 'zh' ? '🔓 解锁全部付费功能' : '🔓 Unlock All Premium'}</Text>

      <View style={s.priceBox}>
        <Text style={s.price}>¥38</Text>
        <Text style={s.priceLabel}>{lang === 'zh' ? '永久买断 · 一次付费 · 终身使用' : 'Lifetime · One-Time'}</Text>
      </View>
      <Text style={s.desc}>{lang === 'zh' ? '未来所有新增功能全部免费更新' : 'All future updates included'}</Text>

      {FEATURES.map((f, i) => (
        <View key={i} style={s.card}>
          <Text style={s.icon}>{f.icon}</Text>
          <View style={s.info}>
            <Text style={s.name}>{f.name[lang]}</Text>
            <Text style={s.detail}>{f.desc[lang]}</Text>
          </View>
        </View>
      ))}

      <View style={s.compare}>
        <View style={s.freeCol}>
          <Text style={s.colTitle}>🆓 {lang === 'zh' ? '免费版' : 'Free'}</Text>
          <Text style={s.colItem}>NPV/IRR</Text>
          <Text style={s.colItem}>{lang === 'zh' ? '贷款计算' : 'Loan'}</Text>
          <Text style={s.colItem}>{lang === 'zh' ? '期权定价' : 'Options'}</Text>
          <Text style={s.colItem}>{lang === 'zh' ? '理财计算' : 'Wealth Calc'}</Text>
          <Text style={s.colItem}>{lang === 'zh' ? '债券定价' : 'Bond'}</Text>
        </View>
        <View style={s.proCol}>
          <Text style={[s.colTitle, { color: '#FFF' }]}>🔓 Pro · ¥38</Text>
          <Text style={s.colItemPro}>{lang === 'zh' ? '贷款对比' : 'Compare'}</Text>
          <Text style={s.colItemPro}>{lang === 'zh' ? '投资模拟' : 'Simulator'}</Text>
          <Text style={s.colItemPro}>{lang === 'zh' ? '信用卡利率' : 'APR'}</Text>
          <Text style={s.colItemPro}>{lang === 'zh' ? '历史记录' : 'History'}</Text>
          <Text style={s.colItemPro}>{lang === 'zh' ? 'PDF导出' : 'PDF Export'}</Text>
          <Text style={s.colItemPro}>{lang === 'zh' ? '多币种' : 'Currency'}</Text>
        </View>
      </View>

      <Pressable
        style={[s.buyBtn, loading && { opacity: 0.6 }]}
        onPress={handleBuy}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={s.buyText}>¥38 {lang === 'zh' ? '立即解锁' : 'Unlock'}</Text>
        )}
      </Pressable>

      <Pressable onPress={handleRestore} disabled={loading}>
        <Text style={s.restore}>
          {lang === 'zh' ? '恢复购买' : 'Restore Purchase'}
        </Text>
      </Pressable>

      <Text style={s.maybe}>{lang === 'zh' ? '左上角返回可继续使用免费功能' : 'Go back to use free features'}</Text>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  body: { flex: 1, backgroundColor: '#f8f9fa' },
  cont: { padding: 24, paddingBottom: 50 },
  title: { fontSize: 20, fontWeight: '800', color: '#1a1a2e', textAlign: 'center', marginBottom: 14 },
  priceBox: { backgroundColor: '#FFF5F0', borderRadius: 16, padding: 16, marginBottom: 8, alignItems: 'center', borderWidth: 1, borderColor: '#FFD0B0' },
  price: { fontSize: 40, fontWeight: '900', color: '#FF8C42' },
  priceLabel: { fontSize: 13, color: '#E67A30', fontWeight: '600', marginTop: 4 },
  desc: { fontSize: 12, color: '#999', textAlign: 'center', marginBottom: 20 },
  card: { flexDirection: 'row', marginBottom: 10, backgroundColor: '#fff', borderRadius: 12, padding: 12 },
  icon: { fontSize: 22, marginRight: 12, marginTop: 2 },
  info: { flex: 1 },
  name: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 2 },
  detail: { fontSize: 12, color: '#888', lineHeight: 17 },
  compare: { flexDirection: 'row', borderRadius: 14, overflow: 'hidden', marginVertical: 16 },
  freeCol: { flex: 1, backgroundColor: '#e8f5e9', padding: 14 },
  proCol: { flex: 1, backgroundColor: '#FF8C42', padding: 14 },
  colTitle: { fontSize: 14, fontWeight: '800', color: '#2e7d32', marginBottom: 8 },
  colItem: { fontSize: 11, color: '#444', paddingVertical: 2 },
  colItemPro: { fontSize: 11, color: '#FFF', paddingVertical: 2 },
  buyBtn: { backgroundColor: '#FF8C42', paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginBottom: 10 },
  buyText: { color: '#fff', fontSize: 18, fontWeight: '800' },
  restore: { textAlign: 'center', color: '#FF8C42', fontSize: 14, fontWeight: '500', paddingVertical: 8 },
  maybe: { textAlign: 'center', color: '#bbb', fontSize: 12, marginTop: 6 },
});
