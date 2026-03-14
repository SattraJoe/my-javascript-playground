const roleConfig = [
  { role: "ADULT_ADMIN", condition: user => user.age > 18 && user.isAdmin },
  { role: "ADULT_USER", condition: user => user.age > 18 && !user.isAdmin },
  { role: "MINOR", condition: user => user.age <= 18 },
];

function getUserType(user) {
  for (const { role, condition } of roleConfig) {
    if (condition(user)) {
      return role;
    }
  }

  return "UNKNOWN"; // Default case if no role matches
}

console.log(getUserType({ age: 25, isAdmin: true })); // ADULT_ADMIN
console.log(getUserType({ age: 30, isAdmin: false })); // ADULT_USER
console.log(getUserType({ age: 15, isAdmin: false })); // MINOR

// Export for testing
module.exports = { getUserType, roleConfig };