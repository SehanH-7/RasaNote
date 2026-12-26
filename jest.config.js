const expoPreset = require('jest-expo/jest-preset');

// Jest cannot run modern "import" syntax from node_modules unless Babel converts it.
// jest-expo already converts React Native and Expo packages. We add the two
// Redux packages that need the same treatment.
const [packagesPattern, ...otherPatterns] = expoPreset.transformIgnorePatterns;

module.exports = {
  preset: 'jest-expo',
  transformIgnorePatterns: [packagesPattern.replace('(?!(', '(?!(immer|react-redux|'), ...otherPatterns],
};
