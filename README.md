# JavaScript Playground with Unit Testing

โปรเจกต์นี้เป็น JavaScript playground สำหรับฝึกเขียนโค้ดและ unit testing โดยใช้ Jest

## 📦 Installation

ติดตั้ง dependencies:

```bash
npm install
```

## 🧪 Running Tests

รัน test ทั้งหมด:
```bash
npm test
```

รัน test แบบ watch mode (รันใหม่อัตโนมัติเมื่อมีการแก้ไขไฟล์):
```bash
npm run test:watch
```

รัน test พร้อมดู code coverage:
```bash
npm run test:coverage
```

รัน test เฉพาะไฟล์:
```bash
npx jest code1.test.js
npx jest code2.test.js
```

## 📁 Project Structure

```
code-exercise/
├── package.json          # Package configuration
├── code1.js             # User role type checker (config-based approach)
├── code1.test.js        # Unit tests for code1.js
├── code2.js             # Utility functions (discount, prime, sum)
├── code2.test.js        # Unit tests for code2.js
└── README.md            # This file
```

## ✨ Features

### code1.js - User Role Type Checker
- ใช้ config-based approach สำหรับกำหนด role
- รองรับ: `ADULT_ADMIN`, `ADULT_USER`, `MINOR`
- ง่ายต่อการเพิ่ม role ใหม่โดยไม่ต้องแก้ไข logic หลัก

### code2.js - Utility Functions
- `calculateDiscountedPrice()` - คำนวณราคาหลังหักส่วนลด
- `isPrime()` - ตรวจสอบจำนวนเฉพาะ
- `sumArray()` - รวมตัวเลขใน array

## 🎯 How to Add New Code Files

1. สร้างไฟล์ใหม่ เช่น `code3.js`:
```javascript
function myFunction() {
  // your code here
}

module.exports = { myFunction };
```

2. สร้างไฟล์ test `code3.test.js`:
```javascript
const { myFunction } = require('./code3');

describe('myFunction', () => {
  test('should do something', () => {
    expect(myFunction()).toBe(/* expected value */);
  });
});
```

3. รัน test:
```bash
npm test
```

## 📚 Jest Testing Basics

### Common Matchers
```javascript
expect(value).toBe(expected);           // Strict equality (===)
expect(value).toEqual(expected);        // Deep equality for objects/arrays
expect(value).toBeTruthy();             // Check if truthy
expect(value).toBeFalsy();              // Check if falsy
expect(value).toBeNull();               // Check if null
expect(value).toBeDefined();            // Check if defined
expect(value).toBeUndefined();          // Check if undefined
expect(value).toBeGreaterThan(number);  // Check if greater than
expect(value).toBeLessThan(number);     // Check if less than
expect(value).toBeCloseTo(number, 2);   // Check floating point (2 decimal places)
expect(array).toContain(item);          // Check if array contains item
expect(fn).toThrow(error);              // Check if function throws error
```

### Test Structure
```javascript
describe('Feature/Function name', () => {
  test('should do something specific', () => {
    // Arrange: Setup test data
    const input = 'test';
    
    // Act: Execute the function
    const result = myFunction(input);
    
    // Assert: Verify the result
    expect(result).toBe('expected');
  });
});
```

## 💡 Tips

- ใช้ `describe()` เพื่อจัดกลุ่ม tests ที่เกี่ยวข้องกัน
- ใช้ `test()` หรือ `it()` สำหรับแต่ละ test case
- เขียน test ให้ครอบคลุมทั้ง happy path และ edge cases
- ตั้งชื่อ test ให้สื่อความหมายชัดเจน
- รัน test บ่อยๆ ระหว่างพัฒนา

## 📖 Learn More

- [Jest Documentation](https://jestjs.io/docs/getting-started)
- [Testing Best Practices](https://github.com/goldbergyoni/javascript-testing-best-practices)
