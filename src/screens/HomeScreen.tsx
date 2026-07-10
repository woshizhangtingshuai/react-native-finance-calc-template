import React, { useLayoutEffect, useState } from 'react'
import { View, Text, ScrollView, StyleSheet, Pressable, Modal } from 'react-native'
import { type NativeStackNavigationProp } from '@react-navigation/native-stack'
import CalcButton from '../components/CalcButton'
import BackgroundFinance from '../components/BackgroundFinance'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { useLanguage } from '../i18n/LanguageContext'
import { translations, t } from '../i18n/translations'

const calculators = [
  {
    key: 'npv',
    icon: '📈',
    color: '#2563eb',
    screen: 'NPV',
  },
  {
    key: 'loan',
    icon: '🏠',
    color: '#059669',
    screen: 'Loan',
  },
  {
    key: 'option',
    icon: '🎯',
    color: '#d97706',
    screen: 'Option',
  },
  {
    key: 'tvm',
    icon: '⏰',
    color: '#7c3aed',
    screen: 'TVM',
  },
  {
    key: 'bond',
    icon: '📋',
    color: '#dc2626',
    screen: 'Bond',
  },
] as const

export default function HomeScreen({ navigation }: { navigation: NativeStackNavigationProp<any> }) {
  const { lang, setLanguage, toggleLanguage } = useLanguage()
  const [showLangPicker, setShowLangPicker] = useState(false)

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Pressable onPress={() => setShowLangPicker(true)} style={styles.langBtn}>
          <Text style={styles.langBtnText}>🌐 {lang === 'zh' ? '中' : 'EN'}</Text>
        </Pressable>
      ),
    })
  }, [lang, toggleLanguage, navigation])

  return (
    <View style={{ flex: 1, position: 'relative' }}>
      <BackgroundFinance />
      <ScrollView style={{ flex: 1, backgroundColor: 'transparent' }} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.greeting}>{t(translations.home.greeting, lang)}</Text>
        <Text style={styles.subtitle}>{t(translations.home.subtitle, lang)}</Text>
        <Pressable onPress={() => setShowLangPicker(true)} style={styles.langToggle}>
          <Text style={styles.langToggleText}>🌐 {lang === 'zh' ? '中文' : 'English'} ▼</Text>
        </Pressable>
      </View>

      {/* Calculator Grid */}
      <View style={styles.grid}>
        {calculators.map((calc, i) => {
          const calcData = translations.calculators[calc.key]
          return (
            <View
              key={i}
              style={[
                styles.gridItem,
                i === calculators.length - 1 && calculators.length % 2 !== 0 && styles.fullWidth,
              ]}
            >
              <CalcButton
                title={t(calcData.title, lang)}
                subtitle={t(calcData.subtitle, lang)}
                icon={calc.icon}
                color={calc.color}
                onPress={() => navigation.navigate(calc.screen)}
              />
            </View>
          )
        })}
      </View>

      {/* Premium Features */}
      <View style={styles.premiumSection}>
        <Text style={styles.premiumTitle}>{t(translations.home.premiumSection, lang)}</Text>
        {translations.home.premiumFeatures.map((f, i) => {
          const screens = ['LoanCompare', 'InvestSim', 'ExportPDF', 'Currency', 'CreditCard'];
          const icons = ['📊', '📈', '📋', '🌍', '💳'];
          return (
            <Pressable key={i} style={styles.premiumCard} onPress={() => navigation.navigate(screens[i])}>
              <Text style={styles.premiumIcon}>{icons[i]}</Text>
              <View style={styles.premiumInfo}>
                <Text style={styles.premiumName}>{t(f.name, lang)}</Text>
                <Text style={styles.premiumDesc}>{t(f.desc, lang)}</Text>
              </View>
              <Text style={styles.premiumArrow}>›</Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={styles.disclaimer}>
        ⚠️ {t(translations.home.disclaimer, lang)}
      </Text>
    </ScrollView>
      <Modal visible={showLangPicker} transparent animationType="fade">
        <Pressable style={styles.langBackdrop} onPress={() => setShowLangPicker(false)}>
          <View style={styles.langCard}>
            <Text style={styles.langTitle}>🌐 {lang === 'zh' ? '选择语言' : 'Select Language'}</Text>
            <Pressable style={[styles.langOpt, lang === 'zh' && styles.langOptActive]} onPress={() => { setLanguage('zh'); setShowLangPicker(false); }}>
              <Text style={[styles.langOptText, lang === 'zh' && styles.langOptTextActive]}>🇨🇳 中文</Text>
            </Pressable>
            <Pressable style={[styles.langOpt, lang === 'en' && styles.langOptActive]} onPress={() => { setLanguage('en'); setShowLangPicker(false); }}>
              <Text style={[styles.langOptText, lang === 'en' && styles.langOptTextActive]}>🇺🇸 English</Text>
            </Pressable>
            <Pressable onPress={() => setShowLangPicker(false)} style={styles.langCancel}>
              <Text style={styles.langCancelText}>{lang === 'zh' ? '取消' : 'Cancel'}</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 12, paddingBottom: 20 },
  header: { marginBottom: 14 },
  greeting: { fontSize: 22, fontWeight: '800', color: '#1a1a2e', marginBottom: 2 },
  subtitle: { fontSize: 12, color: '#888' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 8 },
  gridItem: { width: '48.5%' },
  fullWidth: { width: '100%' },
  compareBox: { marginTop: 12, borderRadius: 14, flexDirection: 'row', overflow: 'hidden' },
  compareCol: { flex: 1, padding: 14 },
  freeCol: { backgroundColor: '#e8f5e9' },
  proCol: { backgroundColor: '#FF8C42' },
  compareTitle: { fontSize: 14, fontWeight: '800', color: '#2e7d32', marginBottom: 8 },
  compareItem: { fontSize: 11, color: '#444', paddingVertical: 3, lineHeight: 16 },
  compareItemPro: { fontSize: 11, color: '#FFF', paddingVertical: 3, lineHeight: 16 },
  compareBold: { fontWeight: '700', color: '#1a1a2e' },
  compareBoldPro: { fontWeight: '700', color: '#FFF' },
  compareDivider: { width: 1 },
  disclaimer: { textAlign: 'center', color: '#bbb', fontSize: 9, fontWeight: '400', marginTop: 10, lineHeight: 13 },
  premiumSection: { marginTop: 10, marginBottom: 4 },
  premiumTitle: { fontSize: 13, fontWeight: '700', color: '#FF8C42', marginBottom: 8 },
  premiumCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF7F0', borderRadius: 12, padding: 10, marginBottom: 6, borderWidth: 1, borderColor: '#FF8C42', elevation: 1, minHeight: 58 },
  premiumCardDisabled: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#f9f9f9', borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1, borderColor: '#eee', minHeight: 70 },
  premiumIcon: { fontSize: 22, marginRight: 10 },
  premiumInfo: { flex: 1 },
  premiumName: { fontSize: 12.5, fontWeight: '600', color: '#333' },
  premiumDesc: { fontSize: 10.5, color: '#888', marginTop: 1 },
  premiumArrow: { fontSize: 18, color: '#FF8C42', fontWeight: '700' },
  premiumSoon: { fontSize: 11, color: '#aaa', fontWeight: '600', backgroundColor: '#f0f0f0', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  langBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 8,
    marginRight: 4,
  },
  langBtnText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: '600',
  },
  langToggle: {
    marginTop: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: 'rgba(37,99,235,0.4)',
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  langToggleText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 10,
    fontWeight: '400',
  },
  // Language picker modal
  langBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  langCard: { backgroundColor: '#fff', borderRadius: 16, width: 260, padding: 24 },
  langTitle: { fontSize: 16, fontWeight: '700', color: '#333', textAlign: 'center', marginBottom: 16 },
  langOpt: { paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, marginBottom: 8, backgroundColor: '#f5f5f5' },
  langOptActive: { backgroundColor: '#FFF5F0', borderWidth: 1, borderColor: '#FF8C42' },
  langOptText: { fontSize: 16, textAlign: 'center', color: '#333' },
  langOptTextActive: { color: '#FF8C42', fontWeight: '700' },
  langCancel: { marginTop: 8, paddingVertical: 10, alignItems: 'center' },
  langCancelText: { fontSize: 13, color: '#999' },
})
