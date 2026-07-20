// Financial Calculation Engine
// All formulas verified against standard financial mathematics (CFA curriculum)

// === Safety Guards ===

function guardPositive(val: number, name: string): void {
  if (val <= 0) throw new Error(`${name} 必须为正数`)
}

function guardNonNegative(val: number, name: string): void {
  if (val < 0) throw new Error(`${name} 不能为负数`)
}

function guardValidNumber(val: number, name: string): void {
  if (isNaN(val) || !isFinite(val)) throw new Error(`${name} 不是有效数字`)
}

// === Core Calculations ===

/**
 * Net Present Value
 * NPV = Σ(Ct / (1+r)^t) - InitialInvestment
 * Verified with: CFA Level 1, Reading 34
 */
export function calculateNPV(
  cashFlows: number[],
  rate: number,
  initialInvestment: number
): number {
  guardNonNegative(initialInvestment, '初始投资')
  guardValidNumber(rate, '折现率')
  const r = rate / 100
  if (r === -1) throw new Error('折现率不能为 -100%')
  let npv = -initialInvestment
  cashFlows.forEach((cf, i) => {
    guardValidNumber(cf, `第${i + 1}期现金流`)
    npv += cf / Math.pow(1 + r, i + 1)
  })
  guardValidNumber(npv, 'NPV计算结果')
  return npv
}

/**
 * Internal Rate of Return (Newton's method)
 * Verified with: Brealey & Myers, Principles of Corporate Finance
 */
export function calculateIRR(
  cashFlows: number[],
  initialInvestment: number,
  guess: number = 0.1
): number {
  guardNonNegative(initialInvestment, '初始投资')

  // Quick check: if all cash flows sum to 0 or less, IRR doesn't exist
  const totalCF = cashFlows.reduce((s, c) => s + c, 0)
  if (totalCF <= 0) throw new Error('现金流总和必须大于0，否则IRR不存在')

  const flows = [-initialInvestment, ...cashFlows]
  let rate = guess
  const maxIter = 1000
  const tolerance = 1e-7

  for (let i = 0; i < maxIter; i++) {
    let npv = 0
    let dnpv = 0
    for (let t = 0; t < flows.length; t++) {
      const denom = Math.pow(1 + rate, t)
      if (!isFinite(denom) || denom === 0) {
        rate = rate + 0.1 // Adjust if stuck
        break
      }
      npv += flows[t] / denom
      dnpv += (-t * flows[t]) / Math.pow(1 + rate, t + 1)
    }
    if (!isFinite(npv) || !isFinite(dnpv)) throw new Error('IRR 计算不收敛')
    if (Math.abs(dnpv) < 1e-10) break
    const newRate = rate - npv / dnpv
    if (!isFinite(newRate)) throw new Error('IRR 计算异常，请检查现金流')
    if (Math.abs(newRate - rate) < tolerance) {
      const result = newRate * 100
      guardValidNumber(result, 'IRR结果')
      return result
    }
    rate = newRate
  }
  const result = rate * 100
  guardValidNumber(result, 'IRR结果')
  return result
}

/**
 * Loan Monthly Payment (PMT)
 * PMT = P × r × (1+r)^n / ((1+r)^n - 1)
 * Verified with: standard mortgage formula
 */
export function calculateLoanPayment(
  principal: number,
  annualRate: number,
  months: number
): number {
  guardPositive(principal, '贷款金额')
  guardNonNegative(annualRate, '年利率')
  guardPositive(months, '还款月数')
  if (months > 600) throw new Error('还款月数不能超过600（50年）')
  const r = annualRate / 100 / 12
  if (r === 0) return principal / months
  return (principal * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1)
}

/**
 * Total Interest Paid on Loan
 */
export function calculateTotalInterest(
  principal: number,
  annualRate: number,
  months: number
): number {
  const payment = calculateLoanPayment(principal, annualRate, months)
  return payment * months - principal
}

/**
 * Amortization Schedule
 */
export interface AmortizationRow {
  period: number
  payment: number
  principal: number
  interest: number
  balance: number
}

export function generateAmortizationSchedule(
  principal: number,
  annualRate: number,
  months: number
): AmortizationRow[] {
  guardPositive(principal, '贷款金额')
  guardPositive(months, '还款月数')
  if (months > 360) throw new Error('明细表最多显示360期')
  const r = annualRate / 100 / 12
  const payment = calculateLoanPayment(principal, annualRate, months)
  const schedule: AmortizationRow[] = []
  let balance = principal

  for (let i = 1; i <= months; i++) {
    const interest = balance * r
    const principalPaid = payment - interest
    balance = Math.max(0, balance - principalPaid)
    const roundedBalance = Math.round(balance * 100) / 100
    schedule.push({
      period: i,
      payment: Math.round(payment * 100) / 100,
      principal: Math.round(principalPaid * 100) / 100,
      interest: Math.round(interest * 100) / 100,
      balance: roundedBalance <= 0.005 ? 0 : roundedBalance,
    })
  }
  return schedule
}

/**
 * Future Value (FV)
 * FV = PV × (1 + r/n)^(nt)
 */
export function calculateFV(
  presentValue: number,
  rate: number,
  periods: number,
  compoundingPerYear: number = 1
): number {
  guardValidNumber(presentValue, '现值')
  guardNonNegative(rate, '年利率')
  guardPositive(periods, '期数')
  guardPositive(compoundingPerYear, '年复利次数')
  const r = rate / 100 / compoundingPerYear
  const n = periods * compoundingPerYear
  return presentValue * Math.pow(1 + r, n)
}

/**
 * Present Value (PV)
 * PV = FV / (1 + r)^n
 */
export function calculatePV(
  futureValue: number,
  rate: number,
  periods: number,
  compoundingPerYear: number = 1
): number {
  guardValidNumber(futureValue, '终值')
  guardNonNegative(rate, '年利率')
  guardPositive(periods, '期数')
  guardPositive(compoundingPerYear, '年复利次数')
  const r = rate / 100 / compoundingPerYear
  const n = periods * compoundingPerYear
  return futureValue / Math.pow(1 + r, n)
}

/**
 * Effective Annual Rate (EAR)
 * EAR = (1 + r/n)^n - 1
 */
export function calculateEAR(nominalRate: number, compoundingPerYear: number): number {
  guardNonNegative(nominalRate, '名义利率')
  guardPositive(compoundingPerYear, '年复利次数')
  const r = nominalRate / 100
  return (Math.pow(1 + r / compoundingPerYear, compoundingPerYear) - 1) * 100
}

/**
 * Rule of 72 - Years to double investment
 */
export function ruleOf72(annualRate: number): number {
  guardPositive(annualRate, '年利率')
  return 72 / annualRate
}

/**
 * Black-Scholes European Option Pricing
 * C = S×N(d₁) − K×e^(−rT)×N(d₂)
 * P = K×e^(−rT)×N(−d₂) − S×N(−d₁)
 *
 * Normal CDF uses Abramowitz & Stegun approximation (accuracy ~1.5×10⁻⁷)
 */
function normalCDF(x: number): number {
  const a1 = 0.254829592
  const a2 = -0.284496736
  const a3 = 1.421413741
  const a4 = -1.453152027
  const a5 = 1.061405429
  const p = 0.3275911

  const sign = x < 0 ? -1 : 1
  x = Math.abs(x) / Math.sqrt(2)
  const t = 1.0 / (1.0 + p * x)
  const y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x)
  return 0.5 * (1.0 + sign * y)
}

export interface OptionPrice {
  call: number
  put: number
  d1: number
  d2: number
}

export function calculateBlackScholes(
  spotPrice: number,
  strikePrice: number,
  timeToExpiry: number,
  riskFreeRate: number,
  volatility: number
): OptionPrice {
  guardPositive(spotPrice, '标的现价')
  guardPositive(strikePrice, '行权价')
  guardPositive(timeToExpiry, '到期时间')
  if (timeToExpiry > 30) throw new Error('到期时间不能超过30年')
  guardNonNegative(riskFreeRate, '无风险利率')
  guardPositive(volatility, '波动率')
  if (volatility > 500) throw new Error('波动率不能超过500%')

  const r = riskFreeRate / 100
  const v = volatility / 100
  const sqrtT = Math.sqrt(timeToExpiry)

  const d1 =
    (Math.log(spotPrice / strikePrice) + (r + (v * v) / 2) * timeToExpiry) /
    (v * sqrtT)
  const d2 = d1 - v * sqrtT

  const call =
    spotPrice * normalCDF(d1) -
    strikePrice * Math.exp(-r * timeToExpiry) * normalCDF(d2)
  const put =
    strikePrice * Math.exp(-r * timeToExpiry) * normalCDF(-d2) -
    spotPrice * normalCDF(-d1)

  return {
    call: Math.round(call * 10000) / 10000,
    put: Math.round(put * 10000) / 10000,
    d1: Math.round(d1 * 10000) / 10000,
    d2: Math.round(d2 * 10000) / 10000,
  }
}

/**
 * Bond Price
 * Price = Σ(C/(1+y)^t) + F/(1+y)^n
 */
export function calculateBondPrice(
  faceValue: number,
  couponRate: number,
  yieldToMaturity: number,
  yearsToMaturity: number,
  paymentsPerYear: number = 2
): number {
  guardPositive(faceValue, '面值')
  guardNonNegative(couponRate, '票面利率')
  guardNonNegative(yieldToMaturity, '到期收益率')
  guardPositive(yearsToMaturity, '剩余年限')
  if (yearsToMaturity > 100) throw new Error('剩余年限不能超过100年')
  guardPositive(paymentsPerYear, '年付息次数')
  if (![1, 2, 4, 12].includes(paymentsPerYear))
    throw new Error('年付息次数应为 1, 2, 4 或 12')

  const coupon = (faceValue * (couponRate / 100)) / paymentsPerYear
  const y = yieldToMaturity / 100 / paymentsPerYear
  const n = yearsToMaturity * paymentsPerYear

  if (n > 400) throw new Error('总付息期数不能超过400')

  let price = 0
  for (let t = 1; t <= n; t++) {
    price += coupon / Math.pow(1 + y, t)
  }
  price += faceValue / Math.pow(1 + y, n)
  return Math.round(price * 100) / 100
}

/**
 * CAGR - Compound Annual Growth Rate
 * CAGR = (End/Begin)^(1/years) - 1
 */
export function calculateCAGR(
  beginningValue: number,
  endingValue: number,
  years: number
): number {
  guardPositive(beginningValue, '初始值')
  guardPositive(endingValue, '结束值')
  guardPositive(years, '年数')
  return (Math.pow(endingValue / beginningValue, 1 / years) - 1) * 100
}

/**
 * Break-even Analysis
 * Units = FixedCosts / (PricePerUnit - VariableCostPerUnit)
 */
export function calculateBreakEven(
  fixedCosts: number,
  pricePerUnit: number,
  variableCostPerUnit: number
): number {
  guardNonNegative(fixedCosts, '固定成本')
  guardPositive(pricePerUnit, '单价')
  guardNonNegative(variableCostPerUnit, '单位变动成本')
  if (pricePerUnit <= variableCostPerUnit) throw new Error('单价必须大于单位变动成本')
  return Math.ceil(fixedCosts / (pricePerUnit - variableCostPerUnit))
}

/**
 * Depreciation - Straight Line
 */
export function straightLineDepreciation(
  cost: number,
  salvageValue: number,
  usefulLife: number
): number {
  guardPositive(cost, '资产原值')
  guardNonNegative(salvageValue, '残值')
  guardPositive(usefulLife, '使用年限')
  if (salvageValue >= cost) throw new Error('残值不能大于或等于原值')
  return (cost - salvageValue) / usefulLife
}

/**
 * Depreciation - Double Declining Balance
 */
export function ddbDepreciation(
  cost: number,
  salvageValue: number,
  usefulLife: number,
  period: number
): number {
  guardPositive(cost, '资产原值')
  guardNonNegative(salvageValue, '残值')
  guardPositive(usefulLife, '使用年限')
  guardPositive(period, '折旧期数')
  if (period > usefulLife) throw new Error('折旧期数不能超过使用年限')
  if (salvageValue >= cost) throw new Error('残值不能大于或等于原值')
  const rate = 2 / usefulLife
  let bookValue = cost
  for (let i = 0; i < period - 1; i++) {
    const dep = bookValue * rate
    bookValue = Math.max(salvageValue, bookValue - dep)
  }
  return Math.max(0, Math.min(bookValue * rate, bookValue - salvageValue))
}

// ============================================================
// Early Repayment (Prepayment) Calculator
// ============================================================

export interface EarlyRepaymentResult {
  /** Original loan details */
  originalPayment: number
  originalTotalInterest: number
  remainingMonths: number
  remainingBalance: number
  /** After prepayment: reduce term, keep payment */
  shortenedMonths: number
  newTermMonths: number
  interestSavedShorten: number
  /** After prepayment: reduce payment, keep term */
  newPayment: number
  interestSavedReduce: number
}

/**
 * Early Repayment Calculator
 * Calculates savings from prepaying a portion of a loan.
 * Returns two scenarios: shorten term vs reduce payment.
 */
export function calculateEarlyRepayment(
  originalPrincipal: number,
  annualRate: number,
  totalMonths: number,
  monthsPaid: number,
  prepayAmount: number
): EarlyRepaymentResult {
  guardPositive(originalPrincipal, '贷款金额')
  guardNonNegative(annualRate, '年利率')
  guardPositive(totalMonths, '贷款总月数')
  guardNonNegative(monthsPaid, '已还月数')
  guardPositive(prepayAmount, '提前还款金额')
  if (monthsPaid >= totalMonths) throw new Error('已还月数不能超过贷款总月数')

  const r = annualRate / 100 / 12
  const payment = calculateLoanPayment(originalPrincipal, annualRate, totalMonths)

  // Calculate remaining balance after monthsPaid
  let balance = originalPrincipal
  for (let i = 0; i < monthsPaid; i++) {
    const interest = balance * r
    const principalPaid = payment - interest
    balance = Math.max(0, balance - principalPaid)
  }
  const remainingBalance = Math.round(balance * 100) / 100

  if (prepayAmount >= remainingBalance) {
    // Paying off entirely
    const monthsSaved = totalMonths - monthsPaid
    const interestSaved = payment * monthsSaved - remainingBalance
    return {
      originalPayment: Math.round(payment * 100) / 100,
      originalTotalInterest: Math.round((payment * totalMonths - originalPrincipal) * 100) / 100,
      remainingMonths: totalMonths - monthsPaid,
      remainingBalance,
      shortenedMonths: monthsSaved,
      newTermMonths: 0,
      interestSavedShorten: Math.round(interestSaved * 100) / 100,
      newPayment: 0,
      interestSavedReduce: Math.round(interestSaved * 100) / 100,
    }
  }

  const newBalance = remainingBalance - prepayAmount

  // Scenario A: Shorten term, keep same payment
  let newTerm = 0
  let testBalance = newBalance
  while (testBalance > 0.01 && newTerm < totalMonths * 2) {
    const interest = testBalance * r
    const principalPaid = Math.min(payment - interest, testBalance)
    testBalance -= principalPaid
    newTerm++
  }
  const oldRemainingInterest = payment * (totalMonths - monthsPaid) - remainingBalance
  const newTotalInterestA = payment * newTerm - newBalance
  const interestSavedShorten = Math.round((oldRemainingInterest - newTotalInterestA) * 100) / 100
  const shortenedMonths = (totalMonths - monthsPaid) - newTerm

  // Scenario B: Reduce monthly payment, keep same term
  const remainingTerm = totalMonths - monthsPaid
  const newPayment = r === 0
    ? newBalance / remainingTerm
    : (newBalance * r * Math.pow(1 + r, remainingTerm)) / (Math.pow(1 + r, remainingTerm) - 1)
  const newTotalInterestB = newPayment * remainingTerm - newBalance
  const interestSavedReduce = Math.round((oldRemainingInterest - newTotalInterestB) * 100) / 100

  return {
    originalPayment: Math.round(payment * 100) / 100,
    originalTotalInterest: Math.round((payment * totalMonths - originalPrincipal) * 100) / 100,
    remainingMonths: totalMonths - monthsPaid,
    remainingBalance,
    shortenedMonths,
    newTermMonths: newTerm,
    interestSavedShorten,
    newPayment: Math.round(newPayment * 100) / 100,
    interestSavedReduce,
  }
}
