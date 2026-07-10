import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = '@calc_history';

export type HistoryEntry = {
  date: string;
  screen: string;       // 'Loan' | 'NPV' | 'Option' | 'TVM' | 'Bond' | 'LoanCompare' | 'InvestSim'
  label: string;
  result: string;
  params: Record<string, string>; // 原始输入参数，用于恢复计算器页面
};

export async function saveToHistory(screen: string, label: string, result: string, params: Record<string, string> = {}) {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const list: HistoryEntry[] = raw ? JSON.parse(raw) : [];
    list.unshift({ date: new Date().toLocaleDateString('zh-CN'), screen, label, result, params });
    if (list.length > 50) list.length = 50;
    await AsyncStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
}

export async function loadHistory(): Promise<HistoryEntry[]> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch { return []; }
}

export async function clearHistory(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}

export async function deleteHistoryEntries(indices: number[]): Promise<HistoryEntry[]> {
  const list = await loadHistory();
  const updated = list.filter((_, i) => !indices.includes(i));
  await AsyncStorage.setItem(KEY, JSON.stringify(updated));
  return updated;
}
