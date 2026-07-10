import React, { createContext, useContext, useState, useCallback } from 'react';

export type Currency = {
  code: string;   // USD, EUR, etc.
  symbol: string; // $, €, etc.
  name: string;   // 美元, 欧元, etc.
  rate: number;   // 1 unit = ? CNY
  locale: string; // en-US, de-DE, etc.
};

// 基础货币：CNY = 1
export const CURRENCIES: Currency[] = [
  { code: 'CNY', symbol: '¥',  name: '人民币',    rate: 1,       locale: 'zh-CN' },
  { code: 'USD', symbol: '$',  name: '美元',      rate: 0.138,   locale: 'en-US' },
  { code: 'EUR', symbol: '€',  name: '欧元',      rate: 0.127,   locale: 'de-DE' },
  { code: 'GBP', symbol: '£',  name: '英镑',      rate: 0.109,   locale: 'en-GB' },
  { code: 'JPY', symbol: '¥',  name: '日元',      rate: 20.85,   locale: 'ja-JP' },
  { code: 'KRW', symbol: '₩',  name: '韩元',      rate: 182.5,   locale: 'ko-KR' },
  { code: 'HKD', symbol: 'HK$',name: '港币',      rate: 1.08,    locale: 'zh-HK' },
  { code: 'AUD', symbol: 'A$', name: '澳元',      rate: 0.208,   locale: 'en-AU' },
  { code: 'SGD', symbol: 'S$', name: '新加坡元',  rate: 0.185,   locale: 'en-SG' },
  { code: 'THB', symbol: '฿',  name: '泰铢',      rate: 4.95,    locale: 'th-TH' },
];

type Ctx = {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  format: (value: number) => string;
};

const CurrencyContext = createContext<Ctx>({} as Ctx);

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrency] = useState<Currency>(CURRENCIES[0]);

  const format = useCallback((value: number) => {
    const converted = value * currency.rate;
    // JPY and KRW don't use decimals
    const decimals = ['JPY', 'KRW'].includes(currency.code) ? 0 : 2;
    return currency.symbol + ' ' + converted.toLocaleString(currency.locale, {
      minimumFractionDigits: decimals, maximumFractionDigits: decimals,
    });
  }, [currency]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, format }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => useContext(CurrencyContext);
