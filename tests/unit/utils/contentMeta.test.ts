// @vitest-environment jsdom
import { nextTick, ref, type Ref } from 'vue'
import { createHead } from '@unhead/vue/client'
import { afterEach, describe, expect, it } from 'vitest'

import type { GuidePage } from '@/lib/guide'
import { SITE_ORIGIN } from '@/lib/site'
import type { AppLocale } from '@/lib/types/i18n'
import { setupGuideContentMeta } from '@/utils/contentMeta'
import { mountInPage, unmountAll } from '../fixtures/mount'

describe('setupGuideContentMeta', () => {
  afterEach(unmountAll)

  // Mounts a component that sets the page's head and returns a reader of the
  // title and canonical link written into the document.
  const mount = (locale: Ref<AppLocale>, page: GuidePage) => {
    mountInPage(
      {
        setup() {
          setupGuideContentMeta(locale, page)
          return () => null
        },
      },
      createHead(),
    )
    return async () => {
      // The client head writes to the document on a timer after each change.
      await new Promise((resolve) => setTimeout(resolve))
      return {
        title: document.title,
        canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      }
    }
  }

  it('follows the site language reactively on its one address', async () => {
    const locale = ref<AppLocale>('en')
    const resolved = mount(locale, 'index')

    expect(await resolved()).toEqual({
      title: 'Guide | Stargazer',
      canonical: `${SITE_ORIGIN}/guide`,
    })

    locale.value = 'zh'
    await nextTick()
    expect(await resolved()).toEqual({
      title: '攻略 | Stargazer',
      canonical: `${SITE_ORIGIN}/guide`,
    })
  })
})
