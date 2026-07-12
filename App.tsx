import React, { useEffect } from 'react'
import { NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { StatusBar } from 'expo-status-bar'
import { LanguageProvider } from './src/i18n/LanguageContext'
import { PremiumProvider } from './src/store/PremiumContext'
import { CurrencyProvider } from './src/store/CurrencyContext'
import { configureRevenueCat } from './src/utils/revenueCat'
import PaywallScreen from './src/screens/PaywallScreen'
import HomeScreen from './src/screens/HomeScreen'
import NPVScreen from './src/screens/NPVScreen'
import LoanScreen from './src/screens/LoanScreen'
import OptionScreen from './src/screens/OptionScreen'
import TVMScreen from './src/screens/TVMScreen'
import BondScreen from './src/screens/BondScreen'
import LoanCompareScreen from './src/screens/LoanCompareScreen'
import InvestSimScreen from './src/screens/InvestSimScreen'
import ExportPDFScreen from './src/screens/ExportPDFScreen'
import CurrencyScreen from './src/screens/CurrencyScreen'
import CreditCardScreen from './src/screens/CreditCardScreen'

const Stack = createNativeStackNavigator()

const screenOptions = {
  headerStyle: { backgroundColor: '#1a1a2e' },
  headerTintColor: '#fff',
  headerTitleStyle: { fontWeight: '700' as const },
  contentStyle: { backgroundColor: '#f0f2f5' },
  animation: 'slide_from_right' as const,
}

export default function App() {
  useEffect(() => {
    // Delay RevenueCat init to avoid blocking app launch
    const t = setTimeout(() => { try { configureRevenueCat(); } catch {} }, 200);
    return () => clearTimeout(t);
  }, []);

  return (
    <LanguageProvider>
      <PremiumProvider>
        <CurrencyProvider>
        <NavigationContainer linking={{ prefixes: ['http://localhost:8270'], config: { screens: { Home: '', Loan: 'loan', NPV: 'npv', Option: 'option', TVM: 'tvm', Bond: 'bond', LoanCompare: 'loancompare', InvestSim: 'investsim', ExportPDF: 'history', Currency: 'currency', CreditCard: 'creditcard', Paywall: 'paywall' } } }}>
          <StatusBar style="light" />
          <Stack.Navigator screenOptions={screenOptions}>
            <Stack.Screen name="Home" component={HomeScreen} options={{ title: '金融计算器' }} />
            <Stack.Screen name="NPV" component={NPVScreen} options={{ title: 'NPV / IRR' }} />
            <Stack.Screen name="Loan" component={LoanScreen} options={{ title: '贷款计算' }} />
            <Stack.Screen name="Option" component={OptionScreen} options={{ title: '期权定价' }} />
            <Stack.Screen name="TVM" component={TVMScreen} options={{ title: '时间价值' }} />
            <Stack.Screen name="Bond" component={BondScreen} options={{ title: '债券定价' }} />
            <Stack.Screen name="LoanCompare" component={LoanCompareScreen} options={{ title: '贷款对比' }} />
            <Stack.Screen name="InvestSim" component={InvestSimScreen} options={{ title: '投资模拟' }} />
            <Stack.Screen name="ExportPDF" component={ExportPDFScreen} options={{ title: '导出记录' }} />
            <Stack.Screen name="Currency" component={CurrencyScreen} options={{ title: '币种换算' }} />
            <Stack.Screen name="CreditCard" component={CreditCardScreen} options={{ title: '信用卡分期' }} />
            <Stack.Screen name="Paywall" component={PaywallScreen} options={{ title: '' }} />
          </Stack.Navigator>
        </NavigationContainer>
        </CurrencyProvider>
      </PremiumProvider>
    </LanguageProvider>
  )
}
