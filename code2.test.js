const { calculateDiscountedPrice, isPrime, sumArray } = require('./code2');

describe('calculateDiscountedPrice', () => {
  test('should calculate 10% discount correctly', () => {
    expect(calculateDiscountedPrice(100, 10)).toBe(90);
  });

  test('should calculate 50% discount correctly', () => {
    expect(calculateDiscountedPrice(200, 50)).toBe(100);
  });

  test('should return original price with 0% discount', () => {
    expect(calculateDiscountedPrice(100, 0)).toBe(100);
  });

  test('should return 0 with 100% discount', () => {
    expect(calculateDiscountedPrice(100, 100)).toBe(0);
  });

  test('should handle decimal prices', () => {
    expect(calculateDiscountedPrice(99.99, 20)).toBeCloseTo(79.99, 2);
  });

  test('should throw error for negative price', () => {
    expect(() => calculateDiscountedPrice(-100, 10)).toThrow('Price cannot be negative');
  });

  test('should throw error for discount over 100', () => {
    expect(() => calculateDiscountedPrice(100, 150)).toThrow('Discount must be between 0 and 100');
  });

  test('should throw error for negative discount', () => {
    expect(() => calculateDiscountedPrice(100, -10)).toThrow('Discount must be between 0 and 100');
  });
});

describe('isPrime', () => {
  test('should return true for prime number 2', () => {
    expect(isPrime(2)).toBe(true);
  });

  test('should return true for prime number 3', () => {
    expect(isPrime(3)).toBe(true);
  });

  test('should return true for prime number 7', () => {
    expect(isPrime(7)).toBe(true);
  });

  test('should return true for prime number 13', () => {
    expect(isPrime(13)).toBe(true);
  });

  test('should return true for large prime number', () => {
    expect(isPrime(97)).toBe(true);
  });

  test('should return false for composite number 4', () => {
    expect(isPrime(4)).toBe(false);
  });

  test('should return false for composite number 9', () => {
    expect(isPrime(9)).toBe(false);
  });

  test('should return false for 1', () => {
    expect(isPrime(1)).toBe(false);
  });

  test('should return false for 0', () => {
    expect(isPrime(0)).toBe(false);
  });

  test('should return false for negative numbers', () => {
    expect(isPrime(-5)).toBe(false);
  });
});

describe('sumArray', () => {
  test('should sum array of positive numbers', () => {
    expect(sumArray([1, 2, 3, 4, 5])).toBe(15);
  });

  test('should sum array with negative numbers', () => {
    expect(sumArray([1, -2, 3, -4, 5])).toBe(3);
  });

  test('should return 0 for empty array', () => {
    expect(sumArray([])).toBe(0);
  });

  test('should handle single element array', () => {
    expect(sumArray([42])).toBe(42);
  });

  test('should handle decimal numbers', () => {
    expect(sumArray([1.5, 2.5, 3.0])).toBe(7);
  });

  test('should handle array with zeros', () => {
    expect(sumArray([0, 0, 0])).toBe(0);
  });

  test('should throw error for non-array input', () => {
    expect(() => sumArray('not an array')).toThrow('Input must be an array');
  });

  test('should throw error for array with non-numeric elements', () => {
    expect(() => sumArray([1, 2, 'three', 4])).toThrow('All elements must be numbers');
  });

  test('should throw error for array with null', () => {
    expect(() => sumArray([1, 2, null, 4])).toThrow('All elements must be numbers');
  });
});
