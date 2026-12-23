/* The one module that talks to Google: it opens Google's sign-in window for an
 * access pass and reads and writes files in the app's own hidden Drive folder.
 *
 * Google's sign-in script loads when a control that may ask for a pass shows
 * (`prepareSignIn`), or at the press. A pass must come from a press: the
 * browser refuses Google's window otherwise. A pass lasts about an hour, is
 * held by the caller in memory only, and cannot be renewed without another
 * press, because a longer-lived key needs a server. */

import type { DriveFile, DriveFiles } from '@/lib/sync/run'

// The label Google knows the site by. It is public, and it works only on the
// addresses registered with it at Google.
const DRIVE_CLIENT_ID = '514722652301-307hgsp27cfcd98d0kdepv1f59sc1p4v.apps.googleusercontent.com'

export type DriveFailure =
  // Google could not be reached at all.
  | 'unreachable'
  // The browser kept Google's window from opening.
  | 'blocked'
  // The sign-in script arrived after the press, too late for the window.
  | 'loading'
  // The visitor closed Google's window.
  | 'closed'
  // Google's window ended without the permission.
  | 'refused'
  // The pass ran out or was withdrawn.
  | 'expired'
  // The visitor's Drive has no room left.
  | 'full'
  | 'failed'

export class DriveError extends Error {
  constructor(
    readonly kind: DriveFailure,
    detail?: string,
  ) {
    super(detail ?? kind)
  }
}

export interface DrivePass {
  token: string
  expiresAt: number
}

interface TokenResponse {
  access_token?: string
  expires_in?: number | string
  error?: string
}

interface GoogleOauth {
  initTokenClient(config: {
    client_id: string
    scope: string
    prompt: string
    login_hint?: string
    callback: (response: TokenResponse) => void
    error_callback: (error: { type: string }) => void
  }): { requestAccessToken(): void }
  hasGrantedAllScopes(response: TokenResponse, scope: string): boolean
  revoke(token: string, done: (result: { successful?: boolean }) => void): void
}

declare global {
  interface Window {
    google?: { accounts?: { oauth2?: GoogleOauth } }
  }
}

const SIGN_IN_SCRIPT = 'https://accounts.google.com/gsi/client'
const SCOPE = 'https://www.googleapis.com/auth/drive.appdata'
const API = 'https://www.googleapis.com/drive/v3'
const UPLOAD_API = 'https://www.googleapis.com/upload/drive/v3'
const FOLDER = 'appDataFolder'

const SCRIPT_TIMEOUT_MS = 8000
const REQUEST_TIMEOUT_MS = 30000

let signIn: Promise<GoogleOauth> | null = null

function loadSignIn(): Promise<GoogleOauth> {
  signIn ??= new Promise<GoogleOauth>((resolve, reject) => {
    const script = document.createElement('script')
    const fail = (): void => {
      script.remove()
      signIn = null
      reject(new DriveError('unreachable'))
    }
    const timer = window.setTimeout(fail, SCRIPT_TIMEOUT_MS)
    script.src = SIGN_IN_SCRIPT
    script.async = true
    script.onload = () => {
      window.clearTimeout(timer)
      const oauth = window.google?.accounts?.oauth2
      if (oauth) resolve(oauth)
      else fail()
    }
    script.onerror = () => {
      window.clearTimeout(timer)
      fail()
    }
    document.head.appendChild(script)
  })
  return signIn
}

/* Starts loading Google's sign-in script. Safari opens Google's window only
 * while it handles the press itself, and loading takes longer than a tap, so
 * a control that may ask for a pass calls this when it shows. */
export function prepareSignIn(): void {
  void loadSignIn().catch(() => {})
}

/* Opens Google's window. With `account`, the address of the connected account,
 * Google does not ask which account, and for a visitor who already agreed the
 * window shuts by itself. Rejects with a DriveError.
 *
 * With the script loaded, the window is asked for before anything is awaited,
 * inside the press. A press that has to wait for the script still asks once it
 * arrives, which a browser that allows a short delay opens, and a window
 * refused then means the wait outlasted the press. */
export function requestPass(account?: string): Promise<DrivePass> {
  const loaded = window.google?.accounts?.oauth2
  if (loaded) return askForPass(loaded, account, 'blocked')
  return loadSignIn().then((oauth) => askForPass(oauth, account, 'loading'))
}

function askForPass(
  oauth: GoogleOauth,
  account: string | undefined,
  blockedAs: DriveFailure,
): Promise<DrivePass> {
  return new Promise<DrivePass>((resolve, reject) => {
    oauth
      .initTokenClient({
        client_id: DRIVE_CLIENT_ID,
        scope: SCOPE,
        prompt: '',
        login_hint: account,
        callback: (response) => {
          if (!response.access_token || !oauth.hasGrantedAllScopes(response, SCOPE)) {
            reject(new DriveError('refused', response.error))
            return
          }
          const seconds = Number(response.expires_in) || 0
          resolve({ token: response.access_token, expiresAt: Date.now() + seconds * 1000 })
        },
        error_callback: (error) =>
          reject(
            new DriveError(
              error.type === 'popup_failed_to_open'
                ? blockedAs
                : error.type === 'popup_closed'
                  ? 'closed'
                  : 'refused',
              error.type,
            ),
          ),
      })
      .requestAccessToken()
  })
}

// Withdraws the site's access at Google, which also ends the pass.
export async function revokePass(pass: DrivePass): Promise<void> {
  const oauth = await loadSignIn()
  const { successful } = await new Promise<{ successful?: boolean }>((resolve) =>
    oauth.revoke(pass.token, resolve),
  )
  if (!successful) throw new DriveError('failed', 'revoke')
}

// The answer's text, read here so that a connection lost halfway through it
// counts as one, like a request that never arrived.
async function call(pass: DrivePass, url: string, init: RequestInit = {}): Promise<string> {
  let response: Response
  let text: string
  try {
    response = await fetch(url, {
      ...init,
      headers: { ...init.headers, Authorization: `Bearer ${pass.token}` },
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    })
    text = await response.text()
  } catch {
    throw new DriveError('unreachable')
  }
  if (response.status === 401) throw new DriveError('expired')
  if (response.status === 403 && text.includes('storageQuotaExceeded')) throw new DriveError('full')
  if (!response.ok) throw new DriveError('failed', `${response.status}`)
  return text
}

const query = (params: Record<string, string>): string => new URLSearchParams(params).toString()

interface ListedFile {
  id: string
  md5Checksum?: string
}

const asDriveFile = ({ id, md5Checksum }: ListedFile): DriveFile => ({
  id,
  checksum: md5Checksum ?? '',
})

async function list(pass: DrivePass, name: string): Promise<ListedFile[]> {
  const answer = await call(
    pass,
    `${API}/files?${query({
      spaces: FOLDER,
      q: `name = '${name}'`,
      // Two devices connecting at once can each create the file. The oldest is
      // the one every device settles on.
      orderBy: 'createdTime',
      fields: 'files(id,md5Checksum)',
    })}`,
  )
  const { files } = JSON.parse(answer) as { files?: ListedFile[] }
  return files ?? []
}

export interface Drive extends DriveFiles {
  // The connected account's address.
  account(): Promise<string>
  // Deletes every file of that name.
  remove(name: string): Promise<void>
}

export function driveWith(pass: DrivePass): Drive {
  return {
    async account() {
      const answer = await call(pass, `${API}/about?${query({ fields: 'user(emailAddress)' })}`)
      const { user } = JSON.parse(answer) as { user?: { emailAddress?: string } }
      if (!user?.emailAddress) throw new DriveError('failed', 'no address')
      return user.emailAddress
    },

    async find(name) {
      const [oldest] = await list(pass, name)
      return oldest ? asDriveFile(oldest) : null
    },

    download: (id) => call(pass, `${API}/files/${id}?${query({ alt: 'media' })}`),

    async upload(name, id, text) {
      const fields = query({ fields: 'id,md5Checksum' })
      if (id !== null) {
        const answer = await call(pass, `${UPLOAD_API}/files/${id}?uploadType=media&${fields}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: text,
        })
        return asDriveFile(JSON.parse(answer) as ListedFile)
      }
      const boundary = `stargazer-${crypto.randomUUID()}`
      const metadata = JSON.stringify({ name, parents: [FOLDER] })
      const body =
        `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
        `--${boundary}\r\nContent-Type: application/json\r\n\r\n${text}\r\n--${boundary}--`
      const answer = await call(pass, `${UPLOAD_API}/files?uploadType=multipart&${fields}`, {
        method: 'POST',
        headers: { 'Content-Type': `multipart/related; boundary=${boundary}` },
        body,
      })
      return asDriveFile(JSON.parse(answer) as ListedFile)
    },

    async remove(name) {
      for (const file of await list(pass, name)) {
        await call(pass, `${API}/files/${file.id}`, { method: 'DELETE' })
      }
    },
  }
}
