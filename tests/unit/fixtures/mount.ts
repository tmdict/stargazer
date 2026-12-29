import { createApp, defineComponent, h, type Component, type Plugin } from 'vue'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'

const mounted: (() => void)[] = []

// jsdom has no matchMedia, which the site reads to lay out for a phone or a
// narrow screen: a page mounted here is a computer's, unless a test stubs its own.
const computerScreen = ((media: string) => ({
  matches: false,
  media,
  addEventListener: () => {},
  removeEventListener: () => {},
})) as unknown as typeof window.matchMedia

// Mounts a root component on a new element of the page, with the plugins
// given, and returns that element.
export function mountInPage(root: Component, ...plugins: Plugin[]): HTMLElement {
  window.matchMedia ??= computerScreen
  const host = document.createElement('div')
  document.body.append(host)
  const app = createApp(root)
  for (const plugin of plugins) app.use(plugin)
  app.mount(host)
  mounted.push(() => {
    app.unmount()
    host.remove()
  })
  return host
}

// A router whose every address is an empty page, for a component that only links
// or reads the address.
export const emptyPages = (): Router =>
  createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:page(.*)', component: { render: () => null } }],
  })

// Runs a composable in a mounted component, so its lifecycle hooks run, and
// returns what it gave. The tree is synchronous: onMounted has run on return.
export function runInSetup<T>(composable: () => T): T {
  let result!: T
  mountInPage(
    defineComponent({
      setup() {
        result = composable()
        return () => h('div')
      },
    }),
  )
  return result
}

// Takes down everything mounted, for a test's afterEach.
export function unmountAll(): void {
  for (const drop of mounted.splice(0)) drop()
}
