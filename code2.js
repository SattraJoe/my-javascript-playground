/**
 * Calculate total price with discount
 * @param {number} price - Original price
 * @param {number} discountPercent - Discount percentage (0-100)
 * @returns {number} Final price after discount
 */
function calculateDiscountedPrice(price, discountPercent) {
  if (price < 0) {
    throw new Error('Price cannot be negative');
  }
  
  if (discountPercent < 0 || discountPercent > 100) {
    throw new Error('Discount must be between 0 and 100');
  }

  const discount = (price * discountPercent) / 100;
  return price - discount;
}

/**
 * Check if a number is prime
 * @param {number} num - Number to check
 * @returns {boolean} True if prime, false otherwise
 */
function isPrime(num) {
  if (num <= 1) return false;
  if (num === 2) return true;
  if (num % 2 === 0) return false;

  for (let i = 3; i <= Math.sqrt(num); i += 2) {
    if (num % i === 0) return false;
  }
  
  return true;
}

/**
 * Sum all numbers in an array
 * @param {number[]} numbers - Array of numbers
 * @returns {number} Sum of all numbers
 */
function sumArray(numbers) {
  if (!Array.isArray(numbers)) {
    throw new Error('Input must be an array');
  }
  
  return numbers.reduce((sum, num) => {
    if (typeof num !== 'number') {
      throw new Error('All elements must be numbers');
    }
    return sum + num;
  }, 0);
}

console.log(calculateDiscountedPrice(100, 20)); // 80
console.log(isPrime(7)); // true
console.log(sumArray([1, 2, 3, 4])); // 10

// Export for testing
module.exports = {
  calculateDiscountedPrice,
  isPrime,
  sumArray
};
