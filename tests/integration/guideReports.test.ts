import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import { build } from 'vite'
import { imagetools } from 'vite-imagetools'
import { expect, test } from 'vitest'

import { guideReports } from '../../scripts/guideReports'
import { SITE_ORIGIN } from '../../src/lib/site'

const root = fileURLToPath(new URL('../../', import.meta.url))

test('guide templates reuse display assets, name their address, preserve content and reject bad input', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'stargazer-guide-'))
  try {
    for (const path of [
      'src/utils',
      'src/pack/images/character',
      'src/pack/images/artifact',
      'src/pack/pvp/s7',
    ]) {
      mkdirSync(join(dir, path), { recursive: true })
    }
    copyFileSync(join(root, 'src/utils/imageAssets.ts'), join(dir, 'src/utils/imageAssets.ts'))
    await sharp({ create: { width: 240, height: 330, channels: 4, background: '#a05080' } })
      .png()
      .toFile(join(dir, 'src/pack/images/character/evie.png'))
    await sharp({ create: { width: 120, height: 120, channels: 4, background: '#30a070' } })
      .png()
      .toFile(join(dir, 'src/pack/images/artifact/starshard.png'))
    writeFileSync(
      join(dir, 'main.ts'),
      `
      import { characterImages, artifactImages } from './src/utils/imageAssets'
      import matcher from './src/pack/images/character/evie.png?format=webp&quality=85&w=180'
      console.log(characterImages, artifactImages, matcher)
    `,
    )
    const templateFile = join(dir, 'src/pack/pvp/s7/index.template.html')
    const template =
      '<head><title>Report</title></head><h1>Anonymous report</h1><svg><image href="{{asset:character/evie}}"/><image href="{{asset:artifact/starshard}}"/></svg><script>window.report = 1</script>'
    writeFileSync(templateFile, template)
    const compile = () =>
      build({
        configFile: false,
        root: dir,
        base: '/test/',
        logLevel: 'silent',
        resolve: { alias: { '@': join(dir, 'src') } },
        plugins: [imagetools({ cache: { dir: join(dir, 'cache') } }), guideReports()],
        build: { minify: false, rolldownOptions: { input: join(dir, 'main.ts') } },
      })
    await compile()
    const html = readFileSync(join(dir, 'dist/guide/pvp/s7.html'), 'utf8')
    const urls = [...html.matchAll(/<image href="([^"]+)"/g)].map((m) => m[1]!)
    const portrait = await sharp(join(dir, 'dist', urls[0]!.slice('/test/'.length))).metadata()
    const artifact = await sharp(join(dir, 'dist', urls[1]!.slice('/test/'.length))).metadata()
    expect([portrait.width, portrait.height]).toEqual([100, 135])
    expect([artifact.width, artifact.height]).toEqual([100, 100])
    const images = (page: string) => page.replace(/<image href="[^"]+"/g, '<image href="image"')
    expect(images(html)).toBe(
      images(template).replace(
        '</head>',
        `<link rel="canonical" href="${SITE_ORIGIN}/guide/pvp/s7">\n</head>`,
      ),
    )
    const assets = readdirSync(join(dir, 'dist/assets'))
    expect(assets.filter((file) => file.endsWith('.webp'))).toHaveLength(3)
    const app = assets
      .filter((file) => file.endsWith('.js'))
      .map((file) => readFileSync(join(dir, 'dist/assets', file), 'utf8'))
      .join('\n')
    expect(app).toContain(urls[0])
    expect(app).toContain(urls[1])
    writeFileSync(templateFile, template.replace('character/evie', 'character/missing'))
    await expect(compile()).rejects.toThrow('Missing guide image in s7: character/missing')
    writeFileSync(templateFile, template.replace('character/evie', 'portrait/evie'))
    await expect(compile()).rejects.toThrow('Unresolved guide image placeholder in s7')
    writeFileSync(templateFile, template)
    mkdirSync(join(dir, 'public/guide/pvp'), { recursive: true })
    writeFileSync(join(dir, 'public/guide/pvp/s7.html'), '')
    await expect(compile()).rejects.toThrow('Guide output already exists: guide/pvp/s7.html')
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
