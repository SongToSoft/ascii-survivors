/** Настройки исходной версии v19. CELL изменяется ползунком во время игры. */
export function createConfig() {
  return {
    CELL: 4,
    ZOOM: 1,
    VH: 203,
    AMB: .72,
    TDIST: 480,
    MAXP: 360,
    MAX_TRAILS: 64,
    MRIP: 24
  };
}
export const CHARS = ".,':;-~=+*#%@&$";
export const CLEN = CHARS.length;
export const COS30 = 0.8660254;
export const isDebugMode = true; // Меняется только в коде (true — включить режим отладки)
