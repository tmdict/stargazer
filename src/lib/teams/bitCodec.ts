/* The pieces every link codec shares: bit-sequential reading and writing
 * (LSB-first), the range check for a value headed into a bit field, and the
 * URL-safe text form of the bytes. Each codec owns only its own layout. */

// Integers only: writeBits truncates fractions the same way it truncates
// oversized values, silently aliasing them to a different id on decode.
export const inRange = (value: unknown, min: number, max: number): boolean =>
  typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max

export class BitWriter {
  private buffer: number[] = []
  private currentByte = 0
  private bitPosition = 0

  writeBits(value: number, bitCount: number): void {
    for (let i = 0; i < bitCount; i++) {
      const bit = (value >> i) & 1
      this.currentByte |= bit << this.bitPosition
      this.bitPosition++

      if (this.bitPosition === 8) {
        this.buffer.push(this.currentByte)
        this.currentByte = 0
        this.bitPosition = 0
      }
    }
  }

  getBytes(): Uint8Array {
    if (this.bitPosition > 0) {
      this.buffer.push(this.currentByte)
    }
    return new Uint8Array(this.buffer)
  }
}

export class BitReader {
  private position = 0

  constructor(private bytes: Uint8Array) {}

  readBits(bitCount: number): number {
    let value = 0
    for (let i = 0; i < bitCount; i++) {
      const byteIndex = Math.floor((this.position + i) / 8)
      const bitIndex = (this.position + i) % 8
      const byte = this.bytes[byteIndex]
      if (byte === undefined) {
        throw new Error('Unexpected end of data')
      }
      const bit = (byte >> bitIndex) & 1
      value |= bit << i
    }
    this.position += bitCount
    return value
  }

  // True only when every remaining bit is final-byte zero padding: the strict
  // full-consumption rule that keeps another format's bytes from misreading
  // as a valid link.
  atCleanEnd(): boolean {
    const remaining = this.bytes.length * 8 - this.position
    if (remaining < 0 || remaining >= 8) return false
    return remaining === 0 || this.readBits(remaining) === 0
  }
}

// Unpadded base64url: six bits a character, so the text is a third longer
// than the bytes.
const URL_SAFE_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'

// Both directions work on preallocated buffers: a saved-team library decodes
// every record at load, and building a few hundred 4 KB texts a character or
// a byte at a time would cost a phone tens of megabytes.
const CHAR_CODES = Uint8Array.from(URL_SAFE_CHARS, (char) => char.charCodeAt(0))
const CHAR_VALUES = new Int8Array(128).fill(-1)
CHAR_CODES.forEach((code, value) => (CHAR_VALUES[code] = value))
const TEXT_DECODER = new TextDecoder()

export function bytesToUrlSafe(bytes: Uint8Array): string {
  const codes = new Uint8Array(Math.ceil((bytes.length * 8) / 6))
  let written = 0
  let bits = 0
  let bitCount = 0

  for (let i = 0; i < bytes.length; i++) {
    bits = ((bits << 8) | bytes[i]!) & 0xffff
    bitCount += 8

    while (bitCount >= 6) {
      bitCount -= 6
      codes[written++] = CHAR_CODES[(bits >> bitCount) & 0x3f]!
    }
  }

  if (bitCount > 0) {
    codes[written++] = CHAR_CODES[(bits << (6 - bitCount)) & 0x3f]!
  }

  return TEXT_DECODER.decode(codes)
}

export function urlSafeToBytes(str: string): Uint8Array | null {
  const bytes = new Uint8Array(Math.floor((str.length * 6) / 8))
  let written = 0
  let bits = 0
  let bitCount = 0

  for (let i = 0; i < str.length; i++) {
    const code = str.charCodeAt(i)
    const value = code < 128 ? CHAR_VALUES[code]! : -1
    if (value === -1) {
      console.error('Invalid character in URL-safe string:', str[i])
      return null
    }

    bits = ((bits << 6) | value) & 0xffff
    bitCount += 6

    while (bitCount >= 8) {
      bitCount -= 8
      bytes[written++] = (bits >> bitCount) & 0xff
    }
  }

  return bytes
}
