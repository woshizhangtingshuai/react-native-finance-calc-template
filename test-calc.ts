// === Comprehensive Test Suite ===
// Run: npx tsx test-calc.ts
// Tests all financial calculation functions with known correct values

import * as calc from './src/utils/calculations'

let passed = 0
let failed = 0

function test(name: string, fn: () => void) {
  try {
    fn()
    passed++
  } catch (e: any) {
    failed++
    console.log(`  ❌ FAIL: ${name} — ${e.message}`)
  }
}

function assertEqual(actual: number, expected: number, tolerance: number = 0.01) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`Expected ${expected}, got ${actual}`)
  }
}

function assertThrows(fn: () => void) {
  try { fn(); throw new Error('Did not throw') } catch (e: any) {
    if (e.message === 'Did not throw') throw e
  }
}

console.log('=== Testing NPV ===')
test('NPV basic case', () => {
  const npv = calc.calculateNPV([3000, 4000, 5000, 6000], 10, 10000)
  assertEqual(npv, 3887.71, 0.5)
})

test('NPV with negative rate', () => {
  const npv = calc.calculateNPV([1000, 1000], -5, 1000)
  assertEqual(npv, 1160.66, 0.5)
})

test('NPV invalid initial investment', () => {
  assertThrows(() => calc.calculateNPV([100], 10, -1000))
})

test('NPV with rate = -100%', () => {
  assertThrows(() => calc.calculateNPV([100], -100, 1000))
})

console.log('=== Testing IRR ===')
test('IRR simple case', () => {
  const irr = calc.calculateIRR([110], 100)
  assertEqual(irr, 10, 0.01)
})

test('IRR multi-period', () => {
  const irr = calc.calculateIRR([3000, 4000, 5000, 6000], 10000)
  assertEqual(irr, 24.89, 0.5)
})

test('IRR all zero cash flows', () => {
  assertThrows(() => calc.calculateIRR([0], 100))
})

console.log('=== Testing Loan Payment ===')
test('Loan PMT basic', () => {
  const pmt = calc.calculateLoanPayment(1000000, 4.2, 360)
  assertEqual(pmt, 4890.45, 1)
})

test('Loan PMT zero interest', () => {
  const pmt = calc.calculateLoanPayment(100000, 0, 12)
  assertEqual(pmt, 8333.33, 0.1)
})

test('Loan PMT negative', () => {
  assertThrows(() => calc.calculateLoanPayment(-1000, 5, 12))
})

test('Loan PMT too long', () => {
  assertThrows(() => calc.calculateLoanPayment(1000, 5, 601))
})

console.log('=== Testing Amortization ===')
test('Amortization basic', () => {
  const sched = calc.generateAmortizationSchedule(1000000, 4.2, 360)
  if (sched.length !== 360) throw new Error('Wrong length')
  assertEqual(sched[0].interest, 3500, 0.1)
  if (sched[359].balance > 10) throw new Error('Final balance not zero: ' + sched[359].balance)
})

test('Amortization too long', () => {
  assertThrows(() => calc.generateAmortizationSchedule(1000, 5, 361))
})

console.log('=== Testing FV ===')
test('FV basic', () => {
  const fv = calc.calculateFV(10000, 8, 10, 1)
  assertEqual(fv, 21589.25, 0.1)
})

test('FV with monthly compounding', () => {
  const fv = calc.calculateFV(10000, 8, 1, 12)
  assertEqual(fv, 10830.00, 0.1)
})

test('FV invalid input', () => {
  assertThrows(() => calc.calculateFV(1000, 5, 10, 0))
})

console.log('=== Testing PV ===')
test('PV basic', () => {
  const pv = calc.calculatePV(21589.25, 8, 10, 1)
  assertEqual(pv, 10000, 1)
})

console.log('=== Testing EAR ===')
test('EAR basic', () => {
  const ear = calc.calculateEAR(8, 4)
  assertEqual(ear, 8.24, 0.1)
})

console.log('=== Testing Rule of 72 ===')
test('Rule of 72', () => {
  const years = calc.ruleOf72(8)
  assertEqual(years, 9, 0.01)
})

test('Rule of 72 zero rate', () => {
  assertThrows(() => calc.ruleOf72(0))
})

console.log('=== Testing Black-Scholes ===')
test('BS call ATM', () => {
  const result = calc.calculateBlackScholes(100, 100, 1, 5, 20)
  assertEqual(result.call, 10.45, 0.5)
  assertEqual(result.put, 5.57, 0.5)
  const parity = result.call - result.put
  const expected = 100 - 100 * Math.exp(-0.05)
  assertEqual(parity, expected, 0.1)
})

test('BS deep ITM call', () => {
  const result = calc.calculateBlackScholes(150, 100, 1, 5, 20)
  if (result.call < 50 || result.call > 60) throw new Error('Deep ITM call wrong: ' + result.call)
  if (result.put > 3) throw new Error('Deep ITM put should be small: ' + result.put)
})

test('BS zero volatility', () => {
  assertThrows(() => calc.calculateBlackScholes(100, 100, 1, 5, 0))
})

test('BS zero time', () => {
  assertThrows(() => calc.calculateBlackScholes(100, 100, 0, 5, 20))
})

test('BS put-call parity', () => {
  const result = calc.calculateBlackScholes(120, 95, 0.5, 3, 30)
  const parity = result.call - result.put
  const expected = 120 - 95 * Math.exp(-0.03 * 0.5)
  assertEqual(parity, expected, 0.01)
})

console.log('=== Testing Bond Price ===')
test('Bond at par', () => {
  const price = calc.calculateBondPrice(1000, 5, 5, 5, 2)
  assertEqual(price, 1000, 0.1)
})

test('Bond premium', () => {
  const price = calc.calculateBondPrice(1000, 8, 5, 5, 2)
  if (price <= 1000) throw new Error('Should be premium: ' + price)
})

test('Bond discount', () => {
  const price = calc.calculateBondPrice(1000, 3, 5, 5, 2)
  if (price >= 1000) throw new Error('Should be discount: ' + price)
})

test('Bond invalid frequency', () => {
  assertThrows(() => calc.calculateBondPrice(1000, 5, 5, 5, 3))
})

console.log('=== Testing CAGR ===')
test('CAGR basic', () => {
  const cagr = calc.calculateCAGR(10000, 20000, 5)
  assertEqual(cagr, 14.87, 0.1)
})

test('CAGR negative', () => {
  assertThrows(() => calc.calculateCAGR(0, 100, 5))
})

console.log('=== Testing Break-Even ===')
test('Break-even basic', () => {
  const be = calc.calculateBreakEven(10000, 50, 30)
  if (be !== 500) throw new Error('Expected 500, got ' + be)
})

test('Break-even loss', () => {
  assertThrows(() => calc.calculateBreakEven(10000, 10, 20))
})

console.log('=== Testing Depreciation ===')
test('Straight line', () => {
  const dep = calc.straightLineDepreciation(10000, 1000, 5)
  assertEqual(dep, 1800, 0.01)
})

test('DDB year 1', () => {
  const dep = calc.ddbDepreciation(10000, 1000, 5, 1)
  assertEqual(dep, 4000, 0.01)
})

test('DDB year 2', () => {
  const dep = calc.ddbDepreciation(10000, 1000, 5, 2)
  assertEqual(dep, 2400, 0.01)
})

console.log(`\n========================================`)
console.log(`  Results: ${passed} passed, ${failed} failed`)
console.log(`========================================`)
if (failed > 0) process.exit(1)
