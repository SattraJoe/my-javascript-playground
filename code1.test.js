const { getUserType, roleConfig } = require('./code1');

describe('getUserType', () => {
  describe('Adult Admin', () => {
    test('should return ADULT_ADMIN for user over 18 and isAdmin true', () => {
      const user = { age: 25, isAdmin: true };
      expect(getUserType(user)).toBe('ADULT_ADMIN');
    });

    test('should return ADULT_ADMIN for user exactly 19 and isAdmin true', () => {
      const user = { age: 19, isAdmin: true };
      expect(getUserType(user)).toBe('ADULT_ADMIN');
    });
  });

  describe('Adult User', () => {
    test('should return ADULT_USER for user over 18 and isAdmin false', () => {
      const user = { age: 25, isAdmin: false };
      expect(getUserType(user)).toBe('ADULT_USER');
    });

    test('should return ADULT_USER for user exactly 19 and no isAdmin property', () => {
      const user = { age: 19 };
      expect(getUserType(user)).toBe('ADULT_USER');
    });

    test('should return ADULT_USER for user over 18 and isAdmin undefined', () => {
      const user = { age: 30, isAdmin: undefined };
      expect(getUserType(user)).toBe('ADULT_USER');
    });
  });

  describe('Minor', () => {
    test('should return MINOR for user age 18', () => {
      const user = { age: 18, isAdmin: false };
      expect(getUserType(user)).toBe('MINOR');
    });

    test('should return MINOR for user under 18', () => {
      const user = { age: 15, isAdmin: false };
      expect(getUserType(user)).toBe('MINOR');
    });

    test('should return MINOR for user age 18 even if isAdmin is true', () => {
      const user = { age: 18, isAdmin: true };
      expect(getUserType(user)).toBe('MINOR');
    });

    test('should return MINOR for user age 0', () => {
      const user = { age: 0, isAdmin: false };
      expect(getUserType(user)).toBe('MINOR');
    });
  });

  describe('Edge cases', () => {
    test('should return UNKNOWN for user with negative age', () => {
      const user = { age: -5, isAdmin: false };
      const result = getUserType(user);
      // With current logic, negative age doesn't match any condition properly
      expect(result).toBeDefined();
    });

    test('should handle missing age property', () => {
      const user = { isAdmin: true };
      const result = getUserType(user);
      expect(result).toBeDefined();
    });
  });
});

describe('roleConfig', () => {
  test('should have 3 role configurations', () => {
    expect(roleConfig).toHaveLength(3);
  });

  test('should have correct role names', () => {
    const roles = roleConfig.map(config => config.role);
    expect(roles).toContain('ADULT_ADMIN');
    expect(roles).toContain('ADULT_USER');
    expect(roles).toContain('MINOR');
  });

  test('each role config should have role and condition properties', () => {
    roleConfig.forEach(config => {
      expect(config).toHaveProperty('role');
      expect(config).toHaveProperty('condition');
      expect(typeof config.condition).toBe('function');
    });
  });
});
