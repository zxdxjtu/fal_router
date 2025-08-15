const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
})

// Custom Jest configuration for integration tests
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-node', // Use Node.js environment for API calls
  moduleNameMapper: {
    // Handle module aliases (correct property name)
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  // Handle ES modules
  extensionsToTreatAsEsm: ['.ts'],
  transformIgnorePatterns: [
    'node_modules/(?!(node-fetch)/)',
  ],
  // Only run integration tests
  testMatch: ['<rootDir>/src/__tests__/integration/**/*.test.ts'],
  collectCoverageFrom: [
    'src/services/fal/**/*.{js,jsx,ts,tsx}',
    '!src/services/fal/**/*.d.ts',
    '!src/services/fal/__tests__/**',
  ],
  coverageReporters: ['text', 'lcov', 'html'],
  // Longer timeout for real API calls
  testTimeout: 300000, // 5 minutes
  // Only show errors to reduce noise during long-running tests
  verbose: true,
  silent: false,
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig)