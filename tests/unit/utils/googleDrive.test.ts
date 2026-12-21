import { afterEach, expect, it, vi } from 'vitest'

import { requestPass } from '@/utils/googleDrive'

afterEach(() => {
  vi.unstubAllGlobals()
})

// Guards a bug seen on iPhone Safari: the first press after a reload showed the
// blocked-window message and the second worked, because the press waited for
// Google's sign-in script before asking for the window.
it("asks for Google's window within the press once the sign-in script is loaded", () => {
  let asked = false
  vi.stubGlobal('window', {
    google: {
      accounts: {
        oauth2: {
          initTokenClient: () => ({
            requestAccessToken: () => {
              asked = true
            },
          }),
        },
      },
    },
  })
  void requestPass()
  expect(asked).toBe(true)
})
