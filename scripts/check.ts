// npm run check runs every check side by side, so it takes about as long as the
// tests alone. It changes no source file, and prints a check's output only when
// the check fails.

import { spawn } from 'node:child_process'
import { exit } from 'node:process'

const CHECKS = {
  format: 'prettier --check src/ docs/ tests/',
  types: 'vue-tsc --build',
  lint: 'eslint .',
  // The other checks slow the tests down, so they get half the cores, which
  // leaves room for the rest, and more time than a run of their own needs.
  tests: 'vitest run --maxWorkers=50% --testTimeout=120000',
}

/** Resolves to whether the check passed. */
const run = (name: string, command: string): Promise<boolean> =>
  new Promise((resolve) => {
    const start = performance.now()
    const child = spawn(command, { shell: true })
    let output = ''
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding('utf8').on('data', (text: string) => (output += text))
    }
    child.on('close', (code) => {
      const seconds = Math.round((performance.now() - start) / 1000)
      console.log(`${code === 0 ? 'ok' : 'FAILED'}  ${name} (${seconds} s)`)
      if (code !== 0) console.log(output)
      resolve(code === 0)
    })
  })

const passed = await Promise.all(
  Object.entries(CHECKS).map(([name, command]) => run(name, command)),
)
exit(passed.every(Boolean) ? 0 : 1)
