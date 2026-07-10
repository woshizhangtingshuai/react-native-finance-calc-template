import React from 'react';
import { Pressable, Text, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { usePremium } from '../store/PremiumContext';
import ExportPDFButton from './ExportPDFButton';
import type { PDFSection, ChartData } from '../utils/exportPDF';

type Props = {
  title: string;
  inputs: { label: string; value: string }[];
  sections: PDFSection[];
  charts?: ChartData[];
  note?: string;
  screenshots?: string[];
  lang: 'zh' | 'en';
  style?: any;
};

export default function LockedPDFButton(props: Props) {
  const { isPremium } = usePremium();
  const navigation = useNavigation();

  if (isPremium) {
    return <ExportPDFButton {...props} />;
  }

  return (
    <Pressable style={s.locked} onPress={() => (navigation as any).navigate('Paywall')}>
      <Text style={s.icon}>🔒</Text>
      <View>
        <Text style={s.title}>{props.lang === 'zh' ? '导出 PDF 报告' : 'Export PDF Report'}</Text>
        <Text style={s.sub}>{props.lang === 'zh' ? '解锁高级功能后可使用' : 'Unlock Premium to export'}</Text>
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  locked: { marginTop: 14, paddingVertical: 14, paddingHorizontal: 16, borderRadius: 12, backgroundColor: '#f5f5f5', borderWidth: 1, borderColor: '#e0e0e0', flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 20, marginRight: 10 },
  title: { fontSize: 14, fontWeight: '600', color: '#999' },
  sub: { fontSize: 11, color: '#bbb', marginTop: 2 },
});
