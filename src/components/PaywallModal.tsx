import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView, Alert } from 'react-native';
import { usePremium } from '../store/PremiumContext';
import { useLanguage } from '../i18n/LanguageContext';

const FEATURES = [
  {
    icon: '📊',
    name:    { zh: '贷款多方案对比',         en: 'Loan Comparison' },
    desc:    { zh: '等额本息/等额本金/组合贷，三种方案柱状图同时对比，利率差1%省几十万一眼看清', en: 'Compare 3 loan plans side-by-side with charts. See how 1% rate difference saves you thousands.' },
  },
  {
    icon: '📈',
    name:    { zh: '投资回报模拟',           en: 'Investment Simulator' },
    desc:    { zh: '每月定投能滚到多少钱？复利曲线图+本金对比，20年后的自己会感谢现在算这一笔', en: 'See how monthly investments compound over time with growth charts.' },
  },
  {
    icon: '💳',
    name:    { zh: '信用卡分期真实利率',     en: 'Credit Card Real APR' },
    desc:    { zh: '银行说分期手续费3%→真实年化利率可能超13%。IRR算法揪出隐藏利率，别再被坑', en: 'Banks hide the real APR. Our IRR calculator reveals the truth behind installment fees.' },
  },
  {
    icon: '📋',
    name:    { zh: '历史记录 + PDF 导出',    en: 'History & PDF Export' },
    desc:    { zh: '每次计算结果自动存档，点一下就能跳回原来页面。一键导出PDF报告，发给客户或自己存档', en: 'Auto-saved history. Tap to reopen any calculation. Export PDF reports in one tap.' },
  },
  {
    icon: '🌍',
    name:    { zh: '多币种实时换算',         en: 'Multi-Currency' },
    desc:    { zh: '10种货币互算，输入任意一个其余九个自动换算。出国/海淘/外汇投资必备', en: '10 currencies. Enter any one, the rest auto-convert.' },
  },
];

const STRINGS = {
  title:      { zh: '🔓 解锁全部付费功能',                  en: '🔓 Unlock All Premium' },
  price:      { zh: '¥38',                                 en: '$4.99' },
  priceLabel: { zh: '永久买断 · 一次付费 · 终身使用',        en: 'Lifetime · One-Time · All Updates Free' },
  desc:       { zh: '未来所有新增功能全部免费更新',           en: 'All future features included at no extra cost.' },
  buyBtn:     { zh: '¥38 立即解锁',                        en: 'Unlock for $4.99' },
  restore:    { zh: '恢复购买',                            en: 'Restore Purchase' },
  maybe:      { zh: '先试用免费功能',                       en: 'Try Free Features First' },
};

export default function PaywallModal({ onClose }: { onClose?: () => void }) {
  const { showPaywall, closePaywall, unlock, isPremium } = usePremium();
  const { lang } = useLanguage();
  const S = STRINGS;

  const handleClose = () => {
    closePaywall();
    if (onClose) onClose();
  };

  const handleBuy = () => {
    if (__DEV__) {
      unlock();
    } else {
      Alert.alert('Coming Soon', 'Purchases will be available in the next update.');
    }
  };

  const handleRestore = () => {
    if (__DEV__) {
      unlock();
    } else {
      Alert.alert('Coming Soon', 'Restore purchases will be available in the next update.');
    }
  };

  if (!showPaywall || isPremium) return null;

  return (
    <View style={s.backdrop}>
        <View style={s.glassOverlay} />
        <View style={s.card}>
          <Pressable style={s.closeBtn} onPress={handleClose}>
            <Text style={s.closeX}>✕</Text>
          </Pressable>
          <ScrollView contentContainerStyle={s.inner} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <Text style={s.title}>{S.title[lang]}</Text>
            <View style={s.priceBox}>
              <Text style={s.price}>{S.price[lang]}</Text>
              <Text style={s.priceLabel}>{S.priceLabel[lang]}</Text>
            </View>
            <Text style={s.desc}>{S.desc[lang]}</Text>

            {/* Feature list with descriptions */}
            <View style={s.featureList}>
              {FEATURES.map((f, i) => (
                <View key={i} style={s.featureCard}>
                  <Text style={s.featureIcon}>{f.icon}</Text>
                  <View style={s.featureBody}>
                    <Text style={s.featureName}>{f.name[lang]}</Text>
                    <Text style={s.featureDesc}>{f.desc[lang]}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* 免费 vs 付费对比 */}
            <View style={s.compareBox}>
              <Text style={s.compareTitle}>{lang === 'zh' ? '📋 免费版包含' : '📋 Free Version'}</Text>
              <Text style={s.compareItem}>✅ {lang === 'zh' ? 'NPV/IRR 净现值与内部收益率' : 'NPV & IRR Calculator'}</Text>
              <Text style={s.compareItem}>✅ {lang === 'zh' ? '贷款计算器（月供+利息+还款表）' : 'Loan Calculator with Schedule'}</Text>
              <Text style={s.compareItem}>✅ {lang === 'zh' ? '期权定价 Black-Scholes 模型' : 'Black-Scholes Options Pricing'}</Text>
              <Text style={s.compareItem}>✅ {lang === 'zh' ? '理财计算 FV/PV/72法则/CAGR' : 'TVM: FV/PV/Rule of 72/CAGR'}</Text>
              <Text style={s.compareItem}>✅ {lang === 'zh' ? '债券定价与到期收益率' : 'Bond Pricing & YTM'}</Text>

              <View style={s.compareDivider} />

              <Text style={s.compareTitle}>{lang === 'zh' ? '🔓 付费版额外解锁' : '🔓 Premium Unlocks'}</Text>
              <Text style={s.compareItemPro}>🔸 {lang === 'zh' ? '贷款多方案对比 + 柱状图' : 'Loan Comparison + Charts'}</Text>
              <Text style={s.compareItemPro}>🔸 {lang === 'zh' ? '投资回报模拟 + 复利曲线图' : 'Investment Simulator + Charts'}</Text>
              <Text style={s.compareItemPro}>🔸 {lang === 'zh' ? '信用卡分期真实利率' : 'Credit Card Real APR'}</Text>
              <Text style={s.compareItemPro}>🔸 {lang === 'zh' ? '历史记录自动保存 + PDF导出' : 'History + PDF Export'}</Text>
              <Text style={s.compareItemPro}>🔸 {lang === 'zh' ? '10种货币实时互算' : 'Multi-Currency (10 currencies)'}</Text>
              <Text style={s.compareItemPro}>🔸 {lang === 'zh' ? '未来所有新增功能免费更新' : 'All Future Features Included'}</Text>
            </View>

            {/* Buy button */}
            <Pressable style={s.buyBtn} onPress={handleBuy}>
              <Text style={s.buyText}>{S.buyBtn[lang]}</Text>
            </Pressable>

            <Pressable style={s.restoreBtn} onPress={handleRestore}>
              <Text style={s.restoreText}>{S.restore[lang]}</Text>
            </Pressable>

            <Pressable onPress={handleClose}>
              <Text style={s.maybe}>{S.maybe[lang]}</Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
  );
}

const s = StyleSheet.create({
  backdrop:    { flex: 1, justifyContent: 'flex-end' },
  glassOverlay:{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,140,66,0.12)' },
  card:        { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '88%' },
  closeBtn:    { position: 'absolute', top: 14, right: 18, zIndex: 10, width: 32, height: 32, borderRadius: 16, backgroundColor: '#f0f0f0', alignItems: 'center', justifyContent: 'center' },
  closeX:      { fontSize: 16, color: '#999', fontWeight: '600' },
  inner:       { padding: 26, paddingBottom: 40 },
  // Header
  title:       { fontSize: 20, fontWeight: '800', color: '#1a1a2e', textAlign: 'center', marginBottom: 12 },
  priceBox:    { backgroundColor: '#FFF5F0', borderRadius: 16, padding: 16, marginBottom: 10, alignItems: 'center', borderWidth: 1, borderColor: '#FFD0B0' },
  price:       { fontSize: 40, fontWeight: '900', color: '#FF8C42' },
  priceLabel:  { fontSize: 13, color: '#E67A30', fontWeight: '600', marginTop: 4 },
  desc:        { fontSize: 12, color: '#999', textAlign: 'center', marginBottom: 20 },
  // Features
  featureList: { marginBottom: 16 },
  featureCard: { flexDirection: 'row', marginBottom: 14, backgroundColor: '#fafafa', borderRadius: 12, padding: 12 },
  featureIcon: { fontSize: 24, marginRight: 12, marginTop: 2 },
  featureBody: { flex: 1 },
  featureName: { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 3 },
  featureDesc: { fontSize: 12, color: '#777', lineHeight: 18 },
  // Bottom
  // Compare section
  compareBox:     { backgroundColor: '#f8f9fa', borderRadius: 14, padding: 16, marginBottom: 16 },
  compareTitle:   { fontSize: 14, fontWeight: '700', color: '#333', marginBottom: 8 },
  compareItem:    { fontSize: 12, color: '#666', paddingVertical: 3, lineHeight: 18 },
  compareItemPro: { fontSize: 12, color: '#E67A30', paddingVertical: 3, lineHeight: 18, fontWeight: '500' },
  compareDivider: { height: 1, backgroundColor: '#e0e0e0', marginVertical: 12 },
  buyBtn:      { backgroundColor: '#FF8C42', paddingVertical: 16, borderRadius: 14, alignItems: 'center', marginBottom: 8 },
  buyText:     { color: '#fff', fontSize: 18, fontWeight: '800' },
  restoreBtn:  { paddingVertical: 12, alignItems: 'center' },
  restoreText: { color: '#FF8C42', fontSize: 14, fontWeight: '600' },
  maybe:       { textAlign: 'center', color: '#bbb', fontSize: 13, marginTop: 6 },
});
