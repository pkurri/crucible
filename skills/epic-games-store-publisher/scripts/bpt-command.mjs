#!/usr/bin/env node
// Build and check a BuildPatchTool command from release/epic.json.
// Prints the command; never runs it and never reads a secret value.
// Usage: bpt-command.mjs <release/epic.json> <upload|list|label> [--used versions.txt]
// Exit 0 = command printed, 1 = config problems (printed), 2 = usage error.
import {existsSync, readFileSync} from 'node:fs'

const VERSION_RE = /^[A-Za-z0-9.+\-_]{1,100}$/
const ID_KEYS = ['organizationId', 'productId', 'artifactId', 'clientId']
const SECRETISH = /secret|password|token/i

export function check(cfg, mode, used = []) {
  const errs = []
  for (const k of ID_KEYS)
    if (!cfg[k] || typeof cfg[k] !== 'string') errs.push(`missing ${k}`)
  for (const [k, v] of Object.entries(cfg))
    if (SECRETISH.test(k) && k !== 'clientSecretEnvVar')
      errs.push(
        `${k}: secret values never go in this file; use clientSecretEnvVar`
      )
  const env = cfg.clientSecretEnvVar
  if (!env || !/^[A-Z_][A-Z0-9_]*$/.test(env))
    errs.push('clientSecretEnvVar must be an environment variable NAME')
  if (mode === 'upload' || mode === 'label') {
    const v = cfg.buildVersion
    if (!v || !VERSION_RE.test(v))
      errs.push('buildVersion must be 1-100 chars of A-Z a-z 0-9 . + - _')
    else if (mode === 'upload' && used.includes(v))
      errs.push(`buildVersion ${v} was already uploaded for this artifact`)
  }
  if (mode === 'upload') {
    if (!cfg.buildRoot) errs.push('missing buildRoot')
    else if (!existsSync(cfg.buildRoot))
      errs.push(`buildRoot does not exist: ${cfg.buildRoot}`)
    if (cfg.appLaunch === undefined)
      errs.push('missing appLaunch (use "" only for DLC)')
    else if (
      cfg.appLaunch &&
      cfg.buildRoot &&
      existsSync(cfg.buildRoot) &&
      !existsSync(`${cfg.buildRoot}/${cfg.appLaunch}`)
    )
      errs.push(`appLaunch not found inside buildRoot: ${cfg.appLaunch}`)
  }
  if (mode === 'label') {
    if (!['Live', 'Archive'].includes(cfg.label))
      errs.push('label must be Live or Archive')
    if (!['Windows', 'Win32', 'Mac'].includes(cfg.platform))
      errs.push('platform must be Windows, Win32 or Mac')
  }
  return errs
}

const q = v => `"${String(v).replaceAll('"', '\\"')}"`

export function build(cfg, mode) {
  const tool = cfg.toolPath ?? 'BuildPatchTool'
  const base = [
    `-OrganizationId=${q(cfg.organizationId)}`,
    `-ProductId=${q(cfg.productId)}`,
    `-ArtifactId=${q(cfg.artifactId)}`,
    `-ClientId=${q(cfg.clientId)}`,
    `-ClientSecretEnvVar=${q(cfg.clientSecretEnvVar)}`,
  ]
  if (mode === 'list') return [tool, '-mode=ListBinaries', ...base]
  if (mode === 'label')
    return [
      tool,
      '-mode=LabelBinary',
      ...base,
      `-BuildVersion=${q(cfg.buildVersion)}`,
      `-Label=${q(cfg.label)}`,
      `-Platform=${q(cfg.platform)}`,
      ...(cfg.sandboxId ? [`-SandboxId=${q(cfg.sandboxId)}`] : []),
    ]
  return [
    tool,
    '-mode=UploadBinary',
    ...base,
    `-BuildRoot=${q(cfg.buildRoot)}`,
    `-BuildVersion=${q(cfg.buildVersion)}`,
    `-AppLaunch=${q(cfg.appLaunch)}`,
    `-AppArgs=${q(cfg.appArgs ?? '')}`,
    ...(cfg.cloudDir ? [`-CloudDir=${q(cfg.cloudDir)}`] : []),
    ...(cfg.fileIgnoreList ? [`-FileIgnoreList=${q(cfg.fileIgnoreList)}`] : []),
  ]
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [file, mode, flag, usedFile] = process.argv.slice(2)
  if (!file || !['upload', 'list', 'label'].includes(mode)) {
    console.error(
      'usage: bpt-command.mjs <epic.json> <upload|list|label> [--used versions.txt]'
    )
    process.exit(2)
  }
  let cfg
  try {
    cfg = JSON.parse(readFileSync(file, 'utf8'))
  } catch (e) {
    console.error(`cannot read ${file}: ${e.message}`)
    process.exit(2)
  }
  const used =
    flag === '--used' && usedFile && existsSync(usedFile)
      ? readFileSync(usedFile, 'utf8').split(/\s+/).filter(Boolean)
      : []
  const errs = check(cfg, mode, used)
  if (errs.length) {
    for (const e of errs) console.log(`ERROR ${e}`)
    process.exit(1)
  }
  if (!process.env[cfg.clientSecretEnvVar])
    console.log(
      `NOTE ${cfg.clientSecretEnvVar} is not set in this shell; set it before running.`
    )
  console.log(build(cfg, mode).join(' \\\n  '))
}
