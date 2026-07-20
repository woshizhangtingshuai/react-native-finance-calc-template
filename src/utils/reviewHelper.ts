/**
 * 评分弹窗工具 — 用户完成计算后触发
 *
 * 策略：
 * - 记录累计计算次数（全局，跨计算器）
 * - 第 3 次、第 10 次、第 20 次计算成功后弹出 Apple 原生评分框
 * - 每次弹出至少间隔 30 天
 * - Apple 每年最多展示 3 次（系统限制），所以我们控制在合理范围内
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as StoreReview from 'expo-store-review';

const KEYS = {
  calculationCount: '@review_calc_count',
  lastPromptDate: '@review_last_prompt_date',
};

/** 每次计算成功后调用此函数 */
export async function onCalculationSuccess(): Promise<void> {
  try {
    // 1. 累加计算次数
    const raw = await AsyncStorage.getItem(KEYS.calculationCount);
    const count = (raw ? parseInt(raw, 10) : 0) + 1;
    await AsyncStorage.setItem(KEYS.calculationCount, String(count));

    // 2. 检查是否应该弹窗（第 5/15/30 次）
    const shouldPrompt = [3, 10, 20].includes(count);
    if (!shouldPrompt) return;

    // 3. 检查距离上次弹窗是否超过 30 天
    const lastRaw = await AsyncStorage.getItem(KEYS.lastPromptDate);
    if (lastRaw) {
      const lastDate = new Date(lastRaw);
      const now = new Date();
      const daysSince = (now.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSince < 30) return;
    }

    // 4. 检查是否支持 StoreReview
    const hasAction = await StoreReview.hasAction();
    if (!hasAction) return;

    // 5. 弹出 Apple 原生评分框
    await StoreReview.requestReview();
    await AsyncStorage.setItem(KEYS.lastPromptDate, new Date().toISOString());
  } catch {
    // 静默失败，不影响任何功能
  }
}

/** 重置（仅用于测试） */
export async function resetReviewCounter(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.calculationCount);
  await AsyncStorage.removeItem(KEYS.lastPromptDate);
}
