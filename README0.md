ฉันจะช่วยสร้าง JavaScript playground พร้อม unit testing สำหรับโฟลเดอร์ code-exercise ให้คุณ โดยจะใช้ Jest เป็น testing framework 

Read [](file:///f%3A/sattradev/data/code-interview-0/code-exercise/code1.js)

ตอนนี้ฉันจะสร้าง:
1. ไฟล์ `package.json` สำหรับจัดการ dependencies
2. ไฟล์ `code1.test.js` สำหรับ unit test ของ code1.js
3. ไฟล์ `code2.js` เป็นตัวอย่าง
4. ไฟล์ `code2.test.js` สำหรับ unit test ของ `code2.js`
5. แก้ไข code1.js ให้ export function ออกมา 

Using "Replace String in File"


```

```


Created [](file:///f%3A/sattradev/data/code-interview-0/code-exercise/package.json)

Created [](file:///f%3A/sattradev/data/code-interview-0/code-exercise/code1.test.js)

Created [](file:///f%3A/sattradev/data/code-interview-0/code-exercise/code2.js)

Created [](file:///f%3A/sattradev/data/code-interview-0/code-exercise/code2.test.js)

Created [](file:///f%3A/sattradev/data/code-interview-0/code-exercise/README.md)

Created [](file:///f%3A/sattradev/data/code-interview-0/code-exercise/.gitignore)

ตอนนี้ฉันจะติดตั้ง Jest และรัน tests ให้คุณดู: 

Ran terminal command: cd f:\sattradev\data\code-interview-0\code-exercise; npm install

ตอนนี้ให้รัน tests: 

Ran terminal command: npm test

สุดยอด! 🎉 ตอนนี้ให้ลองดู test coverage: 

Ran terminal command: npm run test:coverage

Perfect! 💯 ได้ 100% code coverage! 

## ✅ สิ่งที่ทำเสร็จแล้ว:

### 📦 สร้าง JavaScript Playground พร้อม Unit Testing
1. **`package.json`** - ติดตั้ง Jest และกำหนด scripts:
   - `npm test` - รัน tests ทั้งหมด
   - `npm run test:watch` - รัน tests แบบ watch mode
   - `npm run test:coverage` - รัน tests พร้อม coverage report

2. **code1.js** - เพิ่ม `module.exports` เพื่อให้สามารถ import ใน test ได้

3. **`code1.test.js`** - สร้าง unit tests สำหรับ `getUserType()`:
   - ทดสอบ ADULT_ADMIN, ADULT_USER, MINOR
   - ทดสอบ edge cases
   - ทดสอบ roleConfig structure

4. **`code2.js`** - สร้างตัวอย่างไฟล์ใหม่พร้อม 3 functions:
   - `calculateDiscountedPrice()` - คำนวณส่วนลด
   - `isPrime()` - ตรวจสอบจำนวนเฉพาะ
   - `sumArray()` - รวมตัวเลขใน array

5. **`code2.test.js`** - สร้าง unit tests ครอบคลุมทุก function ใน code2.js

6. **`README.md`** - คู่มือการใช้งาน พร้อมตัวอย่างและ Jest cheat sheet

7. **`.gitignore`** - ไฟล์สำหรับ ignore node_modules และ coverage

### 🎯 ผลลัพธ์:
- ✅ Tests ทั้งหมด **41 tests passed**
- ✅ Code Coverage **100%** ทุก metrics (Statements, Branches, Functions, Lines)
- ✅ รองรับการเพิ่มไฟล์ code3.js, code4.js ... ได้ง่ายๆ

### 📝 วิธีเพิ่มไฟล์ใหม่:
1. สร้าง `codeX.js` พร้อม `module.exports`
2. สร้าง `codeX.test.js` พร้อม test cases
3. รัน `npm test` - Jest จะหา test files อัตโนมัติ!

ตอนนี้คุณมี JavaScript playground ที่พร้อมสำหรับฝึกเขียนโค้ดและ unit testing แล้ว! 🚀


> PS F:\sattradev\data\code-interview-0\code-exercise> npx jest code2.test.js -t 'isPrime'
 PASS  ./code2.test.js
  calculateDiscountedPrice
    ○ skipped should calculate 10% discount correctly
    ○ skipped should calculate 50% discount correctly
    ○ skipped should return original price with 0% discount
    ○ skipped should return 0 with 100% discount
    ○ skipped should handle decimal prices
    ○ skipped should throw error for negative price
    ○ skipped should throw error for discount over 100
    ○ skipped should throw error for negative discount
  isPrime
    √ should return true for prime number 2 (3 ms)
    √ should return true for prime number 3
    √ should return true for prime number 7 (1 ms)
    √ should return true for prime number 13
    √ should return true for large prime number
    √ should return false for composite number 4
    √ should return false for composite number 9
    √ should return false for 1
    √ should return false for 0 (1 ms)
    √ should return false for negative numbers (1 ms)
  sumArray
    ○ skipped should sum array of positive numbers
    ○ skipped should sum array with negative numbers
    ○ skipped should return 0 for empty array
    ○ skipped should handle single element array
    ○ skipped should handle decimal numbers
    ○ skipped should handle array with zeros
    ○ skipped should throw error for non-array input
    ○ skipped should throw error for array with non-numeric elements
    ○ skipped should throw error for array with null

> Test Suites: 1 passed, 1 total
Tests:       17 skipped, 10 passed, 27 total
Snapshots:   0 total
Time:        0.604 s, estimated 2 s
Ran all test suites matching /code2.test.js/i with tests matching "isPrime".


> PS F:\sattradev\data\code-interview-0\code-exercise> npx jest code2.test.js -t 'isPrime' --coverage
```bash
PS F:\sattradev\data\code-interview-0\code-exercise> npx jest code2.test.js -t 'isPrime' --coverage
```

### Test Results

```plaintext
 PASS  ./code2.test.js
  calculateDiscountedPrice
    ○ skipped should calculate 10% discount correctly
    ○ skipped should calculate 50% discount correctly
    ○ skipped should return original price with 0% discount
    ○ skipped should return 0 with 100% discount
    ○ skipped should handle decimal prices
    ○ skipped should throw error for negative price
    ○ skipped should throw error for discount over 100
    ○ skipped should throw error for negative discount
  isPrime
    √ should return true for prime number 2 (3 ms)
    √ should return true for prime number 3
    √ should return true for prime number 7 (1 ms)
    √ should return true for prime number 13 (1 ms)
    √ should return true for large prime number (1 ms)
    √ should return false for composite number 4 (1 ms)
    √ should return false for composite number 9
    √ should return false for 1
    √ should return false for 0
    √ should return false for negative numbers
  sumArray
    ○ skipped should sum array of positive numbers
    ○ skipped should sum array with negative numbers
    ○ skipped should return 0 for empty array
    ○ skipped should handle single element array
    ○ skipped should handle decimal numbers
    ○ skipped should handle array with zeros
    ○ skipped should throw error for non-array input
    ○ skipped should throw error for array with non-numeric elements
    ○ skipped should throw error for array with null

----------|---------|----------|---------|---------|-------------------
File      | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
----------|---------|----------|---------|---------|-------------------
All files |   36.36 |    33.33 |    12.5 |      25 | 
 code1.js |       0 |        0 |       0 |       0 | 1-18
 code2.js |      50 |    44.44 |      25 |   36.84 | 8-17,43-51       
----------|---------|----------|---------|---------|-------------------
Test Suites: 1 passed, 1 total
Tests:       17 skipped, 10 passed, 27 total
Snapshots:   0 total
Time:        1.658 s
Ran all test suites matching /code2.test.js/i with tests matching "isPrime".
```

เพื่อให้มีหลอดสีเขียว (หรือสีอื่นๆ) แสดง coverage ตรงเลขบรรทัดใน VS Code คุณต้องติดตั้งและตั้งค่าเพิ่มเติมดังนี้:

### 1. ติดตั้ง **Jest Coverage Reporter Extension**
- เปิด **Extensions Marketplace** ใน VS Code
- ค้นหาและติดตั้ง **[Jest Test Explorer](https://marketplace.visualstudio.com/items?itemName=Orta.vscode-jest)** หรือ **[Coverage Gutters](https://marketplace.visualstudio.com/items?itemName=ryanluker.vscode-coverage-gutters)**

### 2. เปิดใช้งาน Coverage Gutters
- หลังจากติดตั้ง **Coverage Gutters**:
  1. รันคำสั่ง `npm run test:coverage` เพื่อสร้างไฟล์ coverage report
  2. ใน VS Code:
     - คลิกขวาที่โฟลเดอร์ `coverage/lcov-report/lcov.info`
     - เลือก **"Display Coverage"**

### 3. ตรวจสอบไฟล์ `lcov.info`
- ไฟล์ `lcov.info` จะถูกสร้างในโฟลเดอร์ `coverage/` หลังจากรัน `npm run test:coverage`
- Extension จะอ่านไฟล์นี้เพื่อแสดง coverage บนเลขบรรทัด

### 4. ตั้งค่าเพิ่มเติมใน VS Code (ถ้าจำเป็น)
- ไปที่ **Settings** (`Ctrl + ,`) และค้นหา `coverage gutters`
- ตรวจสอบให้แน่ใจว่าเปิดใช้งานตัวเลือก:
  - `Coverage Gutter: Enable`
  - `Coverage Gutter: Show Line Coverage`

### 5. รัน Coverage ใหม่
- รันคำสั่ง:
  ```bash
  npm run test:coverage
  ```
- กลับมาที่ VS Code และดูหลอดสีเขียว/แดงตรงเลขบรรทัดในไฟล์โค้ด

### หมายเหตุ
- สีเขียว: บรรทัดที่ถูกทดสอบแล้ว
- สีแดง: บรรทัดที่ยังไม่ได้ทดสอบ
- สีเหลือง: บรรทัดที่ถูกทดสอบบางส่วน

ลองทำตามขั้นตอนนี้ แล้วคุณจะเห็น coverage แสดงใน VS Code! 🚀