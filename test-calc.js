// === Comprehensive Test Suite ===
// Run: node test-calc.js
// Tests all financial calculation functions with known correct values

const tests = []
let passed = 0
let failed = 0

function test(name, fn) {
  try {
    fn()
    passed++
  } catch (e) {
    failed++
    console.log(`  ❌ FAIL: ${name} — ${e.message}`)
  }
}

function assertEqual(actual, expected, tolerance = 0.01) {
  if (Math.abs(actual - expected) > tolerance) {
    throw new Error(`Expected ${expected}, got ${actual}`)
  }
}

function assertThrows(fn, msg) {
  try { fn(); throw new Error('Did not throw') } catch (e) {
    if (e.message === 'Did not throw') throw e
  }
}

// Import calculations
const calc = require('./src/utils/calculations')

console.log('=== Testing NPV ===')
test('NPV basic case', () => {
  // -10000 + 3000/1.1 + 4000/1.21 + 5000/1.331 + 6000/1.4641
  // = -10000 + 2727.27 + 3305.79 + 3756.57 + 4098.08 = 3887.71
  const npv = calc.calculateNPV([3000, 4000, 5000, 6000], 10, 10000)
  assertEqual(npv, 3887.71, 0.5)
})

test('NPV with negative rate', () => {
  // Negative discount rate should still work
  const npv = calc.calculateNPV([1000, 1000], -5, 1000)
  // r = -0.05, NPV = -1000 + 1000/0.95 + 1000/0.9025 = -1000 + 1052.63 + 1108.03 = 1160.66
  assertEqual(npv, 1160.66, 0.5)
})

test('NPV invalid initial investment', () => {
  assertThrows(() => calc.calculateNPV([100], 10, -1000), 'Negative investment')
})

test('NPV with rate = -100%', () => {
  assertThrows(() => calc.calculateNPV([100], -100, 1000), 'Rate = -100%')
})

console.log('=== Testing IRR ===')
test('IRR simple case', () => {
  // Invest 100, get 110 back after 1 year => IRR = 10%
  const irr = calc.calculateIRR([110], 100)
  assertEqual(irr, 10, 0.01)
})

test('IRR multi-period', () => {
  // Invest 10000, cash flows 3000,4000,5000,6000
  // Verified in Excel: IRR = 24.89%
  const irr = calc.calculateIRR([3000, 4000, 5000, 6000], 10000)
  assertEqual(irr, 24.89, 0.5)
})

test('IRR all zero cash flows', () => {
  // Invest 100, all future CF = 0 => IRR undefined (total loss)
  assertThrows(() => calc.calculateIRR([0], 100))
})

console.log('=== Testing Loan Payment ===')
test('Loan PMT basic', () => {
  // 100万, 4.2%, 30年(360月)
  // Excel PMT(4.2%/12, 360, 1000000) = 4890.45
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
  // First payment: interest = 1000000 * 0.042/12 = 3500
  assertEqual(sched[0].interest, 3500, 0.1)
  // Last balance should be ~0
  if (sched[359].balance > 10) throw new Error('Final balance not zero: ' + sched[359].balance)
})

test('Amortization too long', () => {
  assertThrows(() => calc.generateAmortizationSchedule(1000, 5, 361))
})

console.log('=== Testing FV ===')
test('FV basic', () => {
  // 10000 at 8% for 10 years = 10000*(1.08)^10 = 21589.25
  const fv = calc.calculateFV(10000, 8, 10, 1)
  assertEqual(fv, 21589.25, 0.1)
})

test('FV with monthly compounding', () => {
  // 10000 at 8% monthly for 1 year = 10000*(1+0.08/12)^12 = 10830.00
  const fv = calc.calculateFV(10000, 8, 1, 12)
  assertEqual(fv, 10830.00, 0.1)
})

test('FV invalid input', () => {
  assertThrows(() => calc.calculateFV(1000, 5, 10, 0))
})

console.log('=== Testing PV ===')
test('PV basic', () => {
  // Need 21589.25 in 10 years at 8% = 21589.25/(1.08)^10 = 10000
  const pv = calc.calculatePV(21589.25, 8, 10, 1)
  assertEqual(pv, 10000, 1)
})

console.log('=== Testing EAR ===')
test('EAR basic', () => {
  // 8% compounded quarterly = (1+0.08/4)^4 - 1 = 8.24%
  const ear = calc.calculateEAR(8, 4)
  assertEqual(ear, 8.24, 0.1)
})

console.log('=== Testing Rule of 72 ===')
test('Rule of 72', () => {
  // 8% return, 72/8 = 9 years to double
  const years = calc.ruleOf72(8)
  assertEqual(years, 9, 0.01)
})

test('Rule of 72 zero rate', () => {
  assertThrows(() => calc.ruleOf72(0))
})

console.log('=== Testing Black-Scholes ===')
test('BS call ATM', () => {
  // S=100, K=100, T=1yr, r=5%, vol=20%
  // Known: Call ≈ 10.45, Put ≈ 5.57
  const result = calc.calculateBlackScholes(100, 100, 1, 5, 20)
  assertEqual(result.call, 10.45, 0.5)
  assertEqual(result.put, 5.57, 0.5)
  // Put-call parity: C - P = S - K*e^(-rT)
  const parity = result.call - result.put
  const expected = 100 - 100 * Math.exp(-0.05)
  assertEqual(parity, expected, 0.1)
})

test('BS deep ITM call', () => {
  // S=150, K=100, T=1, r=5%, vol=20%
  // Call should be close to S - K*e^(-rT) = 150 - 95.12 = 54.88
  const result = calc.calculateBlackScholes(150, 100, 1, 5, 20)
  if (result.call < 50 || result.call > 60) throw new Error('Deep ITM call wrong: ' + result.call)
  // Put should be very small
  if (result.put > 3) throw new Error('Deep ITM put should be small: ' + result.put)
})

test('BS zero volatility', () => {
  assertThrows(() => calc.calculateBlackScholes(100, 100, 1, 5, 0))
})

test('BS zero time', () => {
  assertThrows(() => calc.calculateBlackScholes(100, 100, 0, 5, 20))
})

test('BS put-call parity', () => {
  // Put-call parity must hold for ANY valid inputs
  const result = calc.calculateBlackScholes(120, 95, 0.5, 3, 30)
  const parity = result.call - result.put
  const expected = 120 - 95 * Math.exp(-0.03 * 0.5)
  assertEqual(parity, expected, 0.01)
})

console.log('=== Testing Bond Price ===')
test('Bond at par', () => {
  // Face=1000, coupon=5%, YTM=5%, 5yr => price should be 1000
  const price = calc.calculateBondPrice(1000, 5, 5, 5, 2)
  assertEqual(price, 1000, 0.1)
})

test('Bond premium', () => {
  // coupon > YTM => price > face
  const price = calc.calculateBondPrice(1000, 8, 5, 5, 2)
  if (price <= 1000) throw new Error('Should be premium: ' + price)
})

test('Bond discount', () => {
  // coupon < YTM => price < face
  const price = calc.calculateBondPrice(1000, 3, 5, 5, 2)
  if (price >= 1000) throw new Error('Should be discount: ' + price)
})

test('Bond invalid frequency', () => {
  assertThrows(() => calc.calculateBondPrice(1000, 5, 5, 5, 3))
})

console.log('=== Testing CAGR ===')
test('CAGR basic', () => {
  // 10000 to 20000 in 5 years => (20000/10000)^(1/5) - 1 = 14.87%
  const cagr = calc.calculateCAGR(10000, 20000, 5)
  assertEqual(cagr, 14.87, 0.1)
})

test('CAGR negative', () => {
  assertThrows(() => calc.calculateCAGR(0, 100, 5))
})

console.log('=== Testing Break-Even ===')
test('Break-even basic', () => {
  // Fixed=10000, price=50, var=30 => 10000/(50-30) = 500
  const be = calc.calculateBreakEven(10000, 50, 30)
  if (be !== 500) throw new Error('Expected 500, got ' + be)
})

test('Break-even loss', () => {
  assertThrows(() => calc.calculateBreakEven(10000, 10, 20))
})

console.log('=== Testing Depreciation ===')
test('Straight line', () => {
  // Cost=10000, salvage=1000, life=5 => (10000-1000)/5 = 1800
  const dep = calc.straightLineDepreciation(10000, 1000, 5)
  assertEqual(dep, 1800, 0.01)
})

test('DDB year 1', () => {
  // Cost=10000, salvage=1000, life=5, period=1
  // rate=2/5=40%, dep = 10000*40% = 4000
  const dep = calc.ddbDepreciation(10000, 1000, 5, 1)
  assertEqual(dep, 4000, 0.01)
})

test('DDB year 2', () => {
  // After year 1: book=6000, year 2 dep = 6000*40% = 2400
  const dep = calc.ddbDepreciation(10000, 1000, 5, 2)
  assertEqual(dep, 2400, 0.01)
})

console.log(`\n========================================`)
console.log(`  Results: ${passed} passed, ${failed} failed`)
console.log(`========================================`)
if (failed > 0) process.exit(1)
