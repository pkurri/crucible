// Run: node --test skills/epic-games-store-publisher/scripts/bpt-command.test.mjs
import assert from 'node:assert/strict'
import {mkdirSync, mkdtempSync, writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {test} from 'node:test'
import {build, check} from './bpt-command.mjs'

const root = mkdtempSync(join(tmpdir(), 'bpt-'))
mkdirSync(join(root, 'Win'), {recursive: true})
writeFileSync(join(root, 'Win', 'Game.exe'), '')
const ok = {
  organizationId: 'o-1',
  productId: 'p',
  artifactId: 'a',
  clientId: 'c',
  clientSecretEnvVar: 'EGS_BPT_CLIENT_SECRET',
  buildRoot: join(root, 'Win'),
  buildVersion: '1.0.0-win64-abc',
  appLaunch: 'Game.exe',
  label: 'Live',
  platform: 'Windows',
}

test('valid upload config passes and uses the env var name only', () => {
  assert.deepEqual(check(ok, 'upload'), [])
  const cmd = build(ok, 'upload').join(' ')
  assert.match(cmd, /-mode=UploadBinary/)
  assert.match(cmd, /-ClientSecretEnvVar="EGS_BPT_CLIENT_SECRET"/)
  assert.doesNotMatch(cmd, /-ClientSecret=/)
})

test('a secret value in the config is refused', () => {
  assert.match(
    check({...ok, clientSecret: 'x'}, 'upload').join(),
    /never go in this file/
  )
})

test('bad or reused build versions are refused', () => {
  assert.match(
    check({...ok, buildVersion: '1.0 beta'}, 'upload').join(),
    /buildVersion must be/
  )
  assert.match(
    check(ok, 'upload', ['1.0.0-win64-abc']).join(),
    /already uploaded/
  )
})

test('missing executable inside the build is caught', () => {
  assert.match(
    check({...ok, appLaunch: 'Nope.exe'}, 'upload').join(),
    /appLaunch not found/
  )
})

test('label needs Live or Archive and a known platform', () => {
  assert.match(
    check({...ok, label: 'live', platform: 'Linux'}, 'label').join(),
    /Live or Archive.*Windows, Win32 or Mac/
  )
  assert.match(
    build(ok, 'label').join(' '),
    /-mode=LabelBinary .*-Label="Live" -Platform="Windows"/
  )
})
