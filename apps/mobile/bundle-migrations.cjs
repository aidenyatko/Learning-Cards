const { readdirSync, readFileSync, writeFileSync } = require('node:fs')
const { join } = require('node:path')

// Run in Docker before tsc and Metro. APK startup needs no filesystem asset loader.
const dir = join(__dirname, '../../packages/storage/migrations')
const migrations = Object.fromEntries(
  readdirSync(dir).filter(name => name.endsWith('.sql')).sort()
    .map(name => [name, readFileSync(join(dir, name), 'utf8')])
)
writeFileSync(join(__dirname, 'migrations.json'), JSON.stringify(migrations))
