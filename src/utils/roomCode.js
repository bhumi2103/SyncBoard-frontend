export const EXAMPLE_ROOM_CODE = 'RTW-8K2F'


export function normalizeRoomCode(input) {
  let code = String(input ?? '').trim().toUpperCase()
  if (/^[A-Z0-9]{4}$/.test(code)) code = `RTW-${code}`
  return /^RTW-[A-Z0-9]{4}$/.test(code) ? code : null
}
