// Ids for new vehicles and records (docs/data-model.md: UUID).
// crypto.randomUUID only exists in secure contexts (HTTPS or localhost), so
// the app would fail when opened by IP on the local network, for example to
// try it on a phone. getRandomValues works everywhere and gives the same
// kind of id: a random UUID (version 4).

const UUID_BYTES = 16
// RFC 9562, section 5.4: byte 6 carries the version (4) and byte 8 the
// variant (binary 10) in their high bits; the rest is random.
const VERSION_BYTE = 6
const VERSION_4_BITS = 0x40
const VARIANT_BYTE = 8
const VARIANT_BITS = 0x80
const LOW_NIBBLE_MASK = 0x0f
const LOW_SIX_BITS_MASK = 0x3f
/** Where the hyphens go in the 32 hex characters: 8-4-4-4-12. */
const GROUP_ENDS = [8, 12, 16, 20, 32]

function createRandomUuid(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(UUID_BYTES))
  bytes[VERSION_BYTE] = (bytes[VERSION_BYTE] & LOW_NIBBLE_MASK) | VERSION_4_BITS
  bytes[VARIANT_BYTE] = (bytes[VARIANT_BYTE] & LOW_SIX_BITS_MASK) | VARIANT_BITS
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
  return GROUP_ENDS.map((end, index) => hex.slice(GROUP_ENDS[index - 1] ?? 0, end)).join('-')
}

/** A new random UUID, also outside HTTPS. */
export function createId(): string {
  // The DOM types declare randomUUID always present; outside a secure
  // context the browser leaves it out.
  return 'randomUUID' in crypto ? crypto.randomUUID() : createRandomUuid()
}
