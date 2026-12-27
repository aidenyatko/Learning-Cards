const assert = require('node:assert/strict')
const { dependencies: pins } = require('./package.json')
const bundled = require('./node_modules/expo/bundledNativeModules.json')
const native = require('./node_modules/react-native/package.json')

for (const [name, expected] of Object.entries(pins)) {
  const { version } = require(`./node_modules/${name}/package.json`)
  assert.equal(version, expected, name)
  console.log(name, version)
}
assert.equal(bundled.react, pins.react)
assert.equal(bundled['react-native'], pins['react-native'])
assert.equal(bundled['expo-sqlite'], '~' + pins['expo-sqlite'])
assert.equal(native.dependencies['hermes-compiler'], pins['hermes-compiler'])
