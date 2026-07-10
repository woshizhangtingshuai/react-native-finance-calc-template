export type Language = 'zh' | 'en'

export const translations = {
  // ===== HomeScreen =====
  home: {
    greeting: { zh: '金融计算器', en: 'Finance Calculator' },
    subtitle: { zh: '专业金融计算，简单精准', en: 'Professional & Accurate Financial Tools' },
    featureTitle: { zh: '全部功能 免费使用', en: 'All Features — Free' },
    featureItems: [
      { zh: '📈 NPV净现值 / IRR内部收益率', en: '📈 NPV Net Present Value / IRR' },
      { zh: '🏠 贷款月供 / 总利息 / 还款明细表', en: '🏠 Loan Payments / Interest / Amortization' },
      { zh: '🎯 期权定价 — Black-Scholes 模型', en: '🎯 Option Pricing — Black-Scholes Model' },
      { zh: '⏰ 终值FV / 现值PV / 72法则 / CAGR', en: '⏰ Future Value / Present Value / Rule of 72' },
      { zh: '📋 债券现值定价与到期回报率', en: '📋 Bond Pricing & Yield to Maturity' },
    ],
    disclaimer: {
      zh: '计算结果仅供参考，不构成投资建议。',
      en: 'Results for reference only. Not financial advice.',
    },
    premiumSection: { zh: '🔒 高级功能', en: '🔒 Premium' },
    premiumFeatures: [
      { name: { zh: '🔒 贷款多方案对比', en: '🔒 Loan Comparison' }, desc: { zh: '月供/利息/总还款柱状图对比，一键导出PDF', en: 'Bar charts for payment, interest & total. Export PDF' } },
      { name: { zh: '🔒 投资回报模拟', en: '🔒 Investment Simulator' }, desc: { zh: '复利曲线图 + 定投收益预测', en: 'Compound interest chart + DCA forecast' } },
      { name: { zh: '🔒 历史记录', en: '🔒 History' }, desc: { zh: '自动保存计算记录，点击可跳回原页面', en: 'Auto-saved. Tap to reopen any calculation' } },
      { name: { zh: '🔒 多币种实时换算', en: '🔒 Multi-Currency Converter' }, desc: { zh: '人民币 ↔ 美元/欧元/日元等 10 种货币', en: 'CNY ↔ USD/EUR/JPY & 10 currencies' } },
      { name: { zh: '🔒 信用卡分期真实利率', en: '🔒 Credit Card Real APR' }, desc: { zh: '银行不会告诉你的真实年化利率', en: 'The real APR your bank hides' } },
    ],
    languageSwitch: { zh: 'English', en: '中文' },
  },

  // ===== Calculator Cards (HomeScreen grid) =====
  calculators: {
    npv: {
      title: { zh: 'NPV / IRR', en: 'NPV / IRR' },
      subtitle: { zh: '净现值与内部收益率', en: 'Net Present Value & IRR' },
    },
    loan: {
      title: { zh: '贷款计算', en: 'Loan Calculator' },
      subtitle: { zh: '月供 | 总利息 | 还款计划表', en: 'Payment | Interest | Schedule' },
    },
    option: {
      title: { zh: '期权定价', en: 'Option Pricing' },
      subtitle: { zh: 'Black-Scholes 模型', en: 'Black-Scholes Model' },
    },
    tvm: {
      title: { zh: '理财计算', en: 'Wealth Calc' },
      subtitle: { zh: 'PV | FV | 72法则 | CAGR', en: 'PV | FV | Rule of 72 | CAGR' },
    },
    bond: {
      title: { zh: '债券定价', en: 'Bond Pricing' },
      subtitle: { zh: '债券现值与到期回报率', en: 'Bond Price & Total Return' },
    },
  },

  // ===== Common UI =====
  common: {
    calculate: { zh: '计 算', en: 'Calculate' },
    inputParams: { zh: '输入参数', en: 'Input Parameters' },
    results: { zh: '计算结果', en: 'Results' },
    errorDefault: { zh: '计算错误，请检查输入', en: 'Calculation error, please check inputs' },
    showSchedule: { zh: '查看还款明细表', en: 'View Amortization Schedule' },
    hideSchedule: { zh: '收起明细', en: 'Hide Schedule' },
    morePeriods: { zh: (n: number) => `... 共 ${n} 期，仅展示前12期`, en: (n: number) => `... ${n} periods total, showing first 12` },
  },

  // ===== NPV Screen =====
  npv: {
    initialInvestment: { zh: '初始投资', en: 'Initial Investment' },
    discountRate: { zh: '折现率 (%)', en: 'Discount Rate (%)' },
    cashFlows: { zh: '各期现金流（逗号分隔）', en: 'Cash Flows (comma separated)' },
    cashFlowsHint: { zh: '⚠️ 请使用英文逗号 , 分隔（非中文逗号 ，）', en: '⚠️ Use English commas , to separate (not Chinese ，)' },
    npvLabel: { zh: 'NPV 净现值', en: 'NPV (Net Present Value)' },
    irrLabel: { zh: 'IRR 内部收益率', en: 'IRR (Internal Rate of Return)' },
    npvPositive: { zh: '✅ NPV > 0，项目可行', en: '✅ NPV > 0 — Project is viable' },
    npvNegative: { zh: '⚠️ NPV < 0，项目可能亏损', en: '⚠️ NPV < 0 — Project may lose money' },
    formula: { zh: '公式：NPV = Σ(Ct/(1+r)^t) - I₀', en: 'Formula: NPV = Σ(Ct/(1+r)^t) - I₀' },
    noCashFlows: { zh: '请至少输入一期现金流', en: 'Please enter at least one cash flow' },
    tooManyCashFlows: { zh: '现金流期数不能超过50期', en: 'Cash flows cannot exceed 50 periods' },
  },

  // ===== Loan Screen =====
  loan: {
    loanParams: { zh: '贷款参数', en: 'Loan Parameters' },
    principal: { zh: '贷款金额', en: 'Loan Amount' },
    annualRate: { zh: '年利率 (%)', en: 'Annual Rate (%)' },
    months: { zh: '还款月数', en: 'Number of Months' },
    payment: { zh: '月供', en: 'Monthly Payment' },
    totalInterest: { zh: '总利息', en: 'Total Interest' },
    totalPayment: { zh: '总还款额', en: 'Total Payment' },
    interestRatio: { zh: '利息占比', en: 'Interest Ratio' },
    repaymentPlan: { zh: '还款计划', en: 'Repayment Plan' },
    periodHeader: { zh: '期数', en: 'Period' },
    paymentHeader: { zh: '月供', en: 'Payment' },
    principalHeader: { zh: '本金', en: 'Principal' },
    interestHeader: { zh: '利息', en: 'Interest' },
    balanceHeader: { zh: '余额', en: 'Balance' },
    formula: { zh: '公式：PMT = P × r × (1+r)^n / ((1+r)^n - 1)', en: 'Formula: PMT = P × r × (1+r)^n / ((1+r)^n - 1)' },
    fillPrincipal: { zh: '请填写贷款金额', en: 'Please enter the loan amount' },
    fillMonths: { zh: '请填写还款月数', en: 'Please enter the number of months' },
  },

  // ===== Option Screen =====
  option: {
    optionParams: { zh: '期权参数', en: 'Option Parameters' },
    spotPrice: { zh: '标的现价 S', en: 'Spot Price S' },
    strikePrice: { zh: '行权价 K', en: 'Strike Price K' },
    timeToExpiry: { zh: '到期时间 T (年)', en: 'Time to Expiry T (years)' },
    timeHint: { zh: '0.5 = 6个月', en: '0.5 = 6 months' },
    riskFreeRate: { zh: '无风险利率 r (%)', en: 'Risk-free Rate r (%)' },
    riskFreeHint: { zh: '如3%国债利率', en: 'e.g. 3% treasury rate' },
    volatility: { zh: '波动率 σ (%)', en: 'Volatility σ (%)' },
    volatilityHint: { zh: '25%为典型值', en: '25% is typical' },
    callLabel: { zh: '看涨期权 Call', en: 'Call Option' },
    putLabel: { zh: '看跌期权 Put', en: 'Put Option' },
    formula: {
      zh: '公式：C = S·N(d₁) - K·e^(-rT)·N(d₂)\nd₁ = [ln(S/K) + (r + σ²/2)T] / (σ√T)',
      en: 'Formula: C = S·N(d₁) - K·e^(-rT)·N(d₂)\nd₁ = [ln(S/K) + (r + σ²/2)T] / (σ√T)',
    },
    fillSpot: { zh: '请填写标的现价', en: 'Please enter spot price' },
    fillStrike: { zh: '请填写行权价', en: 'Please enter strike price' },
    fillTime: { zh: '请填写到期时间', en: 'Please enter time to expiry' },
  },

  // ===== TVM Screen =====
  tvm: {
    fvPvTitle: { zh: '终值 / 现值', en: 'Future Value / Present Value' },
    presentValue: { zh: '现值 PV', en: 'Present Value PV' },
    annualRate: { zh: '年利率 (%)', en: 'Annual Rate (%)' },
    periods: { zh: '期数（年）', en: 'Periods (Years)' },
    compoundFreq: { zh: '年复利次数', en: 'Compounding/Year' },
    fvLabel: { zh: '终值 FV', en: 'Future Value FV' },
    investmentReturn: { zh: '投资收益', en: 'Investment Return' },
    earLabel: { zh: '实际年利率 EAR', en: 'Effective Annual Rate' },
    doublingLabel: { zh: '资产翻倍', en: 'Doubling Time' },
    doublingSubtitle: { zh: '72法则', en: 'Rule of 72' },
    cagrTitle: { zh: '年化增长率 CAGR', en: 'CAGR (Annualized Growth)' },
    beginValue: { zh: '初始值', en: 'Beginning Value' },
    endValue: { zh: '结束值', en: 'Ending Value' },
    years: { zh: '年数', en: 'Years' },
    formula: { zh: 'FV = PV × (1 + r/n)^(nt)  |  72法则：资产翻倍年数 ≈ 72 / 年利率', en: 'FV = PV × (1 + r/n)^(nt)  |  Rule of 72: Years to Double ≈ 72 / Rate' },
  },

  // ===== Premium Screens =====
  premium: {
    loanCompare: {
      title: { zh: '贷款对比', en: 'Loan Compare' },
      principal: { zh: '贷款总额', en: 'Loan Amount' },
      rateA: { zh: '方案A 利率 (%)', en: 'Plan A Rate (%)' },
      rateB: { zh: '方案B 利率 (%)', en: 'Plan B Rate (%)' },
      months: { zh: '贷款月数', en: 'Loan Term (months)' },
      calcBtn: { zh: '对比计算', en: 'Compare' },
      bestInterest: { zh: '💡 最省利息', en: '💡 Lowest Interest' },
      monthly: { zh: '月供', en: 'Monthly' },
      totalInterest: { zh: '总利息', en: 'Total Interest' },
      totalPayment: { zh: '总还款', en: 'Total Payment' },
    },
    invest: {
      monthly: { zh: '每月定投', en: 'Monthly Investment' },
      years: { zh: '投资年限', en: 'Investment Years' },
      rate: { zh: '年化收益率 (%)', en: 'Annual Return (%)' },
      calcBtn: { zh: '计算', en: 'Calculate' },
      principal: { zh: '投入本金', en: 'Total Principal' },
      interest: { zh: '复利收益', en: 'Compound Interest' },
      total: { zh: '到期总资产', en: 'Final Value' },
    },
    export: {
      title: { zh: '📋 计算历史记录', en: '📋 Calculation History' },
      empty: { zh: '暂无计算记录。使用任意计算器后，结果会自动保存到这里。', en: 'No history yet. Results from any calculator will appear here.' },
      clear: { zh: '清空记录', en: 'Clear History' },
      exportTitle: { zh: '📄 导出 PDF', en: '📄 Export PDF' },
      exportDesc: { zh: '选择计算记录，一键导出为 PDF 报告文件。（此功能将在后续版本完善）', en: 'Select records to export as PDF report. (Coming soon)' },
    },
    currency: {
      label: { zh: '人民币金额 (CNY)', en: 'Amount in CNY' },
      note: { zh: '※ 参考汇率，实际汇率以银行挂牌为准', en: '※ Reference rates only. Check your bank for actual rates.' },
    },
  },

  // ===== Bond Screen =====
  bond: {
    bondParams: { zh: '债券参数', en: 'Bond Parameters' },
    faceValue: { zh: '面值', en: 'Face Value' },
    couponRate: { zh: '票面利率 (%)', en: 'Coupon Rate (%)' },
    ytm: { zh: '到期收益率 YTM (%)', en: 'Yield to Maturity (%)' },
    yearsToMaturity: { zh: '剩余期限 (年)', en: 'Years to Maturity' },
    frequency: { zh: '年付息次数', en: 'Payments per Year' },
    frequencyHint: { zh: '1=年付, 2=半年付', en: '1=Annual, 2=Semi-annual' },
    bondPrice: { zh: '债券现值', en: 'Bond Price' },
    annualCoupon: { zh: '年息票', en: 'Annual Coupon' },
    totalReturn: { zh: '到期总回报', en: 'Total Return at Maturity' },
    status: { zh: '状态', en: 'Status' },
    premium: { zh: '溢价 (Price > Par)', en: 'Premium (Price > Par)' },
    discount: { zh: '折价 (Price < Par)', en: 'Discount (Price < Par)' },
    atPar: { zh: '平价', en: 'At Par' },
    infoTitle: { zh: '💡 债券定价原理', en: '💡 Bond Pricing Principle' },
    infoLine1: { zh: '• 票面利率 > YTM → 溢价发行', en: '• Coupon Rate > YTM → Premium' },
    infoLine2: { zh: '• 票面利率 < YTM → 折价发行', en: '• Coupon Rate < YTM → Discount' },
    infoLine3: { zh: '• 票面利率 = YTM → 平价发行', en: '• Coupon Rate = YTM → At Par' },
    formula: { zh: '价格 = Σ(C/(1+y)^t) + F/(1+y)^n', en: 'Price = Σ(C/(1+y)^t) + F/(1+y)^n' },
    fillFaceValue: { zh: '请填写面值', en: 'Please enter face value' },
    fillYears: { zh: '请填写剩余年限', en: 'Please enter years to maturity' },
  },
} as const

export function t(obj: { zh: string; en: string } | { zh: string | ((...args: any[]) => string); en: string | ((...args: any[]) => string) }, lang: Language, ...args: any[]): string {
  const val = obj[lang]
  if (typeof val === 'function') return (val as (...args: any[]) => string)(...args)
  return val as string
}
