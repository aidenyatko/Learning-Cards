import { registerRootComponent } from 'expo'
import { Text } from 'react-native'
import { openDatabaseSync } from 'expo-sqlite'

function verify() {
  if (!global.HermesInternal) throw new Error('Expected Hermes')
  const { now, again, good } = require('./smoke').dueTimes
  const db = openDatabaseSync(':memory:')
  try {
    db.execSync('CREATE TABLE review (due INTEGER NOT NULL)')
    db.runSync('INSERT INTO review VALUES (?)', good)
    const row = db.getFirstSync('SELECT due, sqlite_version() AS version FROM review')
    if (row.due !== good) throw new Error('SQLite timestamp mismatch')
    return [
      'Hermes OK',
      'FSRS Again +' + (again - now) / 1000 + 's',
      'FSRS Good +' + (good - now) / 1000 + 's',
      'SQLite ' + row.version + ' OK'
    ].join('\n')
  } finally {
    db.closeSync()
  }
}

let result
try {
  result = verify()
} catch (error) {
  result = 'FAIL ' + String(error)
}

registerRootComponent(function Smoke() {
  return <Text style={{ padding: 40, fontSize: 18, color: '#111', backgroundColor: '#fff' }}>{result}</Text>
})
