import React from 'react';
import { View, StyleSheet } from 'react-native';

export default function BackgroundFinance() {
  return (
    <View style={s.container} pointerEvents="none">
      {/* K线柱状 */}
      {[8, 18, 30, 45, 55, 68, 78, 90].map((left, i) => (
        <View key={`k${i}`} style={[s.kline, {
          left: `${left}%`, top: 30 + (i % 4) * 50,
          height: 40 + Math.random() * 60,
          opacity: 0.12 + Math.random() * 0.08,
        }]} />
      ))}
      {/* 圆点 */}
      {[5, 12, 22, 35, 48, 58, 72, 85, 95].map((left, i) => (
        <View key={`d${i}`} style={[s.dot, {
          left: `${left}%`, top: 60 + (i * 45) % 300,
          width: 8 + (i % 3) * 4, height: 8 + (i % 3) * 4,
          opacity: 0.1 + Math.random() * 0.08,
        }]} />
      ))}
      {/* 趋势折线 */}
      {[0, 15, 28, 42, 55, 70, 82, 100].map((left, i) => (
        <View key={`t${i}`} style={[s.trendDot, {
          left: `${left}%`, top: 150 + (i % 3) * 90,
          opacity: 0.13,
        }]} />
      ))}
      {/* 连接线 */}
      <View style={[s.line, { top: 190, left: '0%', width: '100%', transform: [{ rotate: '-8deg' }] }]} />
      <View style={[s.line, { top: 350, left: '0%', width: '100%', transform: [{ rotate: '5deg' }] }]} />
      <View style={[s.line, { top: 500, left: '0%', width: '100%', transform: [{ rotate: '-3deg' }] }]} />
      {/* 网格 */}
      {[0, 33, 66, 100].map((left, i) => (
        <View key={`g${i}`} style={[s.gridLine, { left: `${left}%` }]} />
      ))}
      {/* 大圆环 */}
      <View style={[s.ring, { top: 80, right: -40 }]} />
      <View style={[s.ring, { bottom: 120, left: -30 }]} />
    </View>
  );
}

const s = StyleSheet.create({
  container: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  kline:    { position: 'absolute', width: 3, backgroundColor: '#2563eb', borderRadius: 1.5 },
  dot:      { position: 'absolute', backgroundColor: '#2563eb', borderRadius: 50 },
  trendDot: { position: 'absolute', width: 7, height: 7, backgroundColor: '#16a34a', borderRadius: 3.5 },
  line:     { position: 'absolute', height: 0.8, backgroundColor: 'rgba(37,99,235,0.08)' },
  gridLine: { position: 'absolute', top: 0, bottom: 0, width: 0.5, backgroundColor: 'rgba(37,99,235,0.04)' },
  ring:     { position: 'absolute', width: 100, height: 100, borderRadius: 50, borderWidth: 1.5, borderColor: 'rgba(37,99,235,0.08)' },
});
