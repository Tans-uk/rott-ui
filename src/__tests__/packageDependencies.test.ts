import * as fs from 'fs'
import {builtinModules} from 'module'
import * as os from 'os'
import * as path from 'path'

import * as ts from 'typescript'

const ROOT = path.resolve(__dirname, '../..')
const SRC = path.join(ROOT, 'src')
const packageJson = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))

// Resolved by the app's Metro and Babel config, not installed from npm.
const VIRTUAL_MODULES = new Set(['rott.config', '@rott-consumer-assets'])
const SOURCE_FILE = /\.(ts|tsx|js|jsx|mjs|cjs)$/
const TEST_DIR = /^__(tests|mocks|fixtures|snapshots)__$/
const TEST_FILE = /\.(test|spec)\.[^.]+$/

/** Source files that are published and run in an app: tests, mocks and fixtures are left out. */
const sourceFiles = (dir: string): string[] =>
  fs.readdirSync(dir, {withFileTypes: true}).flatMap((entry) => {
    const full = path.join(dir, entry.name)

    if (entry.isDirectory()) return TEST_DIR.test(entry.name) ? [] : sourceFiles(full)

    return SOURCE_FILE.test(entry.name) && !TEST_FILE.test(entry.name) ? [full] : []
  })

/** `@scope/name/sub` -> `@scope/name`, `name/sub` -> `name`. */
const packageName = (specifier: string): string => {
  const parts = specifier.split('/')

  return parts.slice(0, specifier.startsWith('@') ? 2 : 1).join('/')
}

const isBuiltin = (specifier: string) =>
  specifier.startsWith('node:') || builtinModules.includes(packageName(specifier))

/**
 * Every module specifier a file names: static and type-only imports, re-exports, `require`,
 * `import()` and `/// <reference types>`. Comments and string contents are not imports.
 */
const specifiersOf = (file: string): string[] => {
  const info = ts.preProcessFile(fs.readFileSync(file, 'utf8'), true, true)

  return [...info.importedFiles, ...info.typeReferenceDirectives].map((ref) => ref.fileName)
}

/** Package name -> the source files (relative to the repository) that import it. */
const importedPackages = () => {
  const users = new Map<string, string[]>()

  for (const file of sourceFiles(SRC)) {
    for (const specifier of specifiersOf(file)) {
      if (specifier.startsWith('.') || specifier.startsWith('/')) continue
      if (VIRTUAL_MODULES.has(specifier) || isBuiltin(specifier)) continue
      const name = packageName(specifier)
      if (name === packageJson.name) continue
      users.set(name, [...(users.get(name) ?? []), path.relative(ROOT, file)])
    }
  }

  return users
}

describe('package.json lists every package that src imports', () => {
  const declared = new Set([
    ...Object.keys(packageJson.dependencies ?? {}),
    ...Object.keys(packageJson.peerDependencies ?? {}),
  ])
  const users = importedPackages()

  it('finds the imports it checks', () => {
    // Guards the scan itself: if it found nothing, the next test would pass on nothing.
    expect(users.get('react-native')?.length).toBeGreaterThan(0)
    expect(users.has('fs')).toBe(false)
    expect(users.has('rott.config')).toBe(false)
  })

  it('declares each one as a dependency or a peer dependency', () => {
    const missing = [...users.keys()]
      .filter((name) => !declared.has(name))
      .sort()
      .map((name) => `${name} (used in ${[...new Set(users.get(name))].sort().join(', ')})`)

    expect(missing).toEqual([])
  })
})

/**
 * The SVG transformer looks for its config from each SVG's own folder upward, so a `.svgrrc` in the
 * package root applies to the library's icons in every app: `#000` becomes the `fill` prop and
 * `#999` the `stroke` prop, which is how Icon's `variant` and `color` reach them.
 */
describe('the package ships the SVG transformer config of its icons', () => {
  it('maps the two icon colours to props', () => {
    const config = JSON.parse(fs.readFileSync(path.join(ROOT, '.svgrrc'), 'utf8'))

    expect(config.replaceAttrValues).toEqual({'#000': '{props.fill}', '#999': '{props.stroke}'})
  })

  it('is in the files npm publishes, at the package root', () => {
    // Packs a stand-in folder: packing the real one makes npm 10 run `prepare` despite
    // `--ignore-scripts`, which rebuilds the package and prints before the JSON.
    const {execFileSync} = jest.requireActual('child_process') as typeof import('child_process')
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rott-ui-pack-'))

    try {
      const {scripts: _scripts, ...withoutScripts} = packageJson
      fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(withoutScripts))
      for (const file of [
        '.svgrrc',
        '.eslintrc',
        'src/.hidden',
        'src/assets/icons/svg/interface/help.svg',
      ]) {
        fs.mkdirSync(path.dirname(path.join(dir, file)), {recursive: true})
        fs.writeFileSync(path.join(dir, file), '')
      }

      const output = execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], {
        cwd: dir,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      })
      const files: string[] = JSON.parse(output)[0].files.map((file: {path: string}) => file.path)

      expect(files).toContain('src/assets/icons/svg/interface/help.svg')
      expect(files).toContain('.svgrrc')
      // `!**/.*` in `files` still keeps other dot files out; `.svgrrc` is listed after it.
      expect(files).not.toContain('.eslintrc')
      expect(files).not.toContain('src/.hidden')
    } finally {
      fs.rmSync(dir, {recursive: true, force: true})
    }
  }, 30000)
})
