export default {
  testEnvironment: "node",
  transform: {},
  extensionsToTreatAsEsm: [],
  moduleNameMapper: {
    "^(\\.{1,2}/.*)\\.js$": "$1",
  },
  testMatch: ["**/tests/**/*.test.js"],
  testPathIgnorePatterns: [
    "/node_modules/",
    // Batch data lives in node:test suites run by `npm run test:batches`;
    // Jest cannot execute them and would report them as empty suites.
    "africaBatchData\\.test\\.js$",
  ],
  collectCoverageFrom: ["src/**/*.js", "!src/server.js", "!src/migrations/**"],
  coverageDirectory: "coverage",
  coverageReporters: ["text", "lcov", "clover"],
  setupFiles: ["./tests/setup.js"],
  testTimeout: 10000,
};
