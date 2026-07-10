import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { exportCalculationPDF, type PDFSection, type ChartData } from '../utils/exportPDF';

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

export default function ExportPDFButton({ title, inputs, sections, charts, note, screenshots, lang, style }: Props) {
  return (
    <Pressable
      style={[s.btn, style]}
      onPress={() => exportCalculationPDF(title, inputs, sections, charts, note, screenshots, lang)}
    >
      <Text style={s.text}>📄 {lang === 'zh' ? '导出 PDF 报告' : 'Export PDF Report'}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  btn: { marginTop: 14, paddingVertical: 14, borderRadius: 12, backgroundColor: '#fff', borderWidth: 1, borderColor: '#FF8C42', alignItems: 'center' },
  text: { color: '#FF8C42', fontSize: 15, fontWeight: '700' },
});
