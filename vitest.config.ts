import { statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { configDefaults, defineConfig } from 'vitest/config'

// These read the PvP data, the skill text or the list of each hero's charms,
// which come with the data pack. A copy without it leaves them out and says so.
const PACK_DATA_TESTS = [
  'tests/unit/charms.test.ts',
  'tests/unit/placement/listNames.test.ts',
  'tests/unit/pvp/slData.test.ts',
  'tests/unit/pvp/team.test.ts',
  'tests/unit/utils/skillLocale.test.ts',
]
const keyFile = statSync(new URL('./src/pack/pvp/pvp.key', import.meta.url), {
  throwIfNoEntry: false,
})
const packed = Boolean(keyFile?.size)
if (!packed) console.log(`No data pack, so ${PACK_DATA_TESTS.join(', ')} are skipped`)

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'node',
    globals: false, // Use explicit imports for describe/it/expect
    // Code under test logs its own rejection paths; that output only matters
    // when a test fails.
    silent: 'passed-only',
    // The tests over real data and screenshots take seconds, and several times
    // that on a busy machine, so the default of 5 s fails them for load alone.
    testTimeout: 30_000,
    // A git worktree nested in this folder carries its own copy of the tests.
    include: ['tests/**/*.test.ts'],
    exclude: packed ? configDefaults.exclude : [...configDefaults.exclude, ...PACK_DATA_TESTS],
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})
