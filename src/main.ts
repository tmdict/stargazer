import { createApp } from 'vue'
import { createPinia } from 'pinia'
import { createHead } from '@unhead/vue/client'

import App from './App.vue'
import { vScrollChain } from '@/directives/scrollChain'
import router, { markAppMounted } from '@/router'

import './styles/base.css'
import './styles/columns.css'
import './styles/controls.css'
import './styles/page.css'
import './styles/variables.css'

const app = createApp(App)
// The @unhead/vue range in package.json has to stay within vite-ssg's own. With
// two copies installed, the pages' useHead calls would miss the built head.
const head = createHead()

app.use(createPinia())
app.use(router)
app.use(head)
app.directive('scroll-chain', vScrollChain)

// The script tag is async, so this can run before the page's body is parsed.
if (document.readyState === 'loading') {
  await new Promise((resolve) => document.addEventListener('DOMContentLoaded', resolve))
}
// Mounting replaces the pre-rendered page. Before the first route resolves
// that would draw the home page's top bar over an empty page for a few frames.
// A first route that fails mounts all the same, so the top bar still works.
// Not awaited: a route's chunk imports this one, so it would wait on this
// module while this module waited on it.
const mount = (): void => {
  app.mount('#app')
  markAppMounted()
}
void router.isReady().then(mount, mount)
