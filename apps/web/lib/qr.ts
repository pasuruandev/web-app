/**
 * Minimal ISO/IEC 18004 QR Code matrix generator (Byte mode, ECC Level M,
 * Versions 1-4: up to 62 UTF-8 bytes) with zero external dependencies.
 */

type QrVersionSpec = {
  version: number
  size: number
  dataCodewords: number
  ecCodewords: number
  alignmentCenters: number[]
}

// ECC Level M specifications for Versions 1 to 4 (single block)
const VERSION_SPECS: QrVersionSpec[] = [
  {
    version: 1,
    size: 21,
    dataCodewords: 16,
    ecCodewords: 10,
    alignmentCenters: [],
  },
  {
    version: 2,
    size: 25,
    dataCodewords: 28,
    ecCodewords: 16,
    alignmentCenters: [6, 18],
  },
  {
    version: 3,
    size: 29,
    dataCodewords: 44,
    ecCodewords: 26,
    alignmentCenters: [6, 22],
  },
  {
    version: 4,
    size: 33,
    dataCodewords: 64,
    ecCodewords: 36,
    alignmentCenters: [6, 26],
  },
]

// GF(256) tables with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11d)
const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
{
  let val = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = val
    GF_LOG[val] = i
    val <<= 1
    if (val & 0x100) val ^= 0x11d
  }
  for (let i = 255; i < 512; i++) {
    GF_EXP[i] = GF_EXP[i - 255]!
  }
}

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return GF_EXP[GF_LOG[a]! + GF_LOG[b]!]!
}

function rsGeneratorPoly(degree: number): number[] {
  let poly = [1]
  for (let i = 0; i < degree; i++) {
    const next = new Array<number>(poly.length + 1).fill(0)
    const factor = GF_EXP[i]!
    for (let j = 0; j < poly.length; j++) {
      next[j]! ^= poly[j]!
      next[j + 1]! ^= gfMul(poly[j]!, factor)
    }
    poly = next
  }
  return poly
}

function rsComputeEc(data: number[], ecLen: number): number[] {
  const gen = rsGeneratorPoly(ecLen)
  const res = new Array<number>(ecLen).fill(0)
  for (const byte of data) {
    const factor = byte ^ res[0]!
    res.shift()
    res.push(0)
    for (let i = 0; i < ecLen; i++) {
      res[i]! ^= gfMul(gen[i + 1]!, factor)
    }
  }
  return res
}

function encodeDataCodewords(
  bytes: Uint8Array,
  dataCodewords: number
): number[] {
  const bits: number[] = []
  const pushBits = (value: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) {
      bits.push((value >> i) & 1)
    }
  }

  // Byte mode indicator (0100) + 8-bit length
  pushBits(0b0100, 4)
  pushBits(bytes.length, 8)
  for (const b of bytes) {
    pushBits(b, 8)
  }

  const maxBits = dataCodewords * 8
  const terminatorLen = Math.min(4, maxBits - bits.length)
  pushBits(0, terminatorLen)

  while (bits.length % 8 !== 0) {
    bits.push(0)
  }

  const codewords: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0
    for (let j = 0; j < 8; j++) {
      byte = (byte << 1) | bits[i + j]!
    }
    codewords.push(byte)
  }

  const padBytes = [0xec, 0x11]
  let padIdx = 0
  while (codewords.length < dataCodewords) {
    codewords.push(padBytes[padIdx % 2]!)
    padIdx++
  }

  return codewords
}

function createEmptyGrid(size: number): {
  modules: boolean[][]
  isFunction: boolean[][]
} {
  return {
    modules: Array.from({ length: size }, () =>
      new Array<boolean>(size).fill(false)
    ),
    isFunction: Array.from({ length: size }, () =>
      new Array<boolean>(size).fill(false)
    ),
  }
}

function setFunctionModule(
  modules: boolean[][],
  isFunction: boolean[][],
  r: number,
  c: number,
  dark: boolean
) {
  modules[r]![c] = dark
  isFunction[r]![c] = true
}

function drawFinderPattern(
  modules: boolean[][],
  isFunction: boolean[][],
  top: number,
  left: number
) {
  const size = modules.length
  for (let dr = -1; dr <= 7; dr++) {
    for (let dc = -1; dc <= 7; dc++) {
      const r = top + dr
      const c = left + dc
      if (r < 0 || r >= size || c < 0 || c >= size) continue
      const inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6
      const inBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6
      const inCenter = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4
      setFunctionModule(
        modules,
        isFunction,
        r,
        c,
        inOuter && (inBorder || inCenter)
      )
    }
  }
}

function drawAlignmentPattern(
  modules: boolean[][],
  isFunction: boolean[][],
  centerR: number,
  centerC: number
) {
  for (let dr = -2; dr <= 2; dr++) {
    for (let dc = -2; dc <= 2; dc++) {
      const dark =
        Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)
      setFunctionModule(modules, isFunction, centerR + dr, centerC + dc, dark)
    }
  }
}

function drawFormatBits(
  modules: boolean[][],
  isFunction: boolean[][],
  mask: number
) {
  const size = modules.length
  // ECC Level M = 00, mask = 3 bits -> 5-bit data
  const data = (0b00 << 3) | mask
  let rem = data
  for (let i = 0; i < 10; i++) {
    rem = (rem << 1) ^ (((rem >> 9) & 1) * 0x537)
  }
  const bits = ((data << 10) | rem) ^ 0x5412

  for (let i = 0; i <= 5; i++) {
    setFunctionModule(modules, isFunction, 8, i, ((bits >> i) & 1) === 1)
  }
  setFunctionModule(modules, isFunction, 8, 7, ((bits >> 6) & 1) === 1)
  setFunctionModule(modules, isFunction, 8, 8, ((bits >> 7) & 1) === 1)
  setFunctionModule(modules, isFunction, 7, 8, ((bits >> 8) & 1) === 1)
  for (let i = 9; i < 15; i++) {
    setFunctionModule(modules, isFunction, 14 - i, 8, ((bits >> i) & 1) === 1)
  }

  for (let i = 0; i < 8; i++) {
    setFunctionModule(
      modules,
      isFunction,
      8,
      size - 1 - i,
      ((bits >> i) & 1) === 1
    )
  }
  for (let i = 8; i < 15; i++) {
    setFunctionModule(
      modules,
      isFunction,
      size - 15 + i,
      8,
      ((bits >> i) & 1) === 1
    )
  }
  setFunctionModule(modules, isFunction, size - 8, 8, true)
}

function maskCondition(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0
    case 1:
      return r % 2 === 0
    case 2:
      return c % 3 === 0
    case 3:
      return (r + c) % 3 === 0
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0
    case 7:
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0
  }
}

function penaltyScore(modules: boolean[][]): number {
  const size = modules.length
  let score = 0

  // Rule 1: 5+ consecutive same-color modules
  for (let r = 0; r < size; r++) {
    let runLen = 1
    for (let c = 1; c < size; c++) {
      if (modules[r]![c] === modules[r]![c - 1]) {
        runLen++
        if (runLen === 5) score += 3
        else if (runLen > 5) score += 1
      } else {
        runLen = 1
      }
    }
  }
  for (let c = 0; c < size; c++) {
    let runLen = 1
    for (let r = 1; r < size; r++) {
      if (modules[r]![c] === modules[r - 1]![c]) {
        runLen++
        if (runLen === 5) score += 3
        else if (runLen > 5) score += 1
      } else {
        runLen = 1
      }
    }
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r++) {
    for (let c = 0; c < size - 1; c++) {
      const v = modules[r]![c]
      if (
        v === modules[r]![c + 1] &&
        v === modules[r + 1]![c] &&
        v === modules[r + 1]![c + 1]
      ) {
        score += 3
      }
    }
  }

  return score
}

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text)
  const spec =
    VERSION_SPECS.find((s) => bytes.length + 2 <= s.dataCodewords) ??
    VERSION_SPECS[VERSION_SPECS.length - 1]!

  const clampedBytes =
    bytes.length > spec.dataCodewords - 2
      ? bytes.slice(0, spec.dataCodewords - 2)
      : bytes

  const data = encodeDataCodewords(clampedBytes, spec.dataCodewords)
  const ec = rsComputeEc(data, spec.ecCodewords)
  const allCodewords = [...data, ...ec]

  const { modules, isFunction } = createEmptyGrid(spec.size)

  drawFinderPattern(modules, isFunction, 0, 0)
  drawFinderPattern(modules, isFunction, 0, spec.size - 7)
  drawFinderPattern(modules, isFunction, spec.size - 7, 0)

  // Timing patterns
  for (let i = 8; i < spec.size - 8; i++) {
    setFunctionModule(modules, isFunction, 6, i, i % 2 === 0)
    setFunctionModule(modules, isFunction, i, 6, i % 2 === 0)
  }

  // Alignment patterns
  for (const r of spec.alignmentCenters) {
    for (const c of spec.alignmentCenters) {
      if (isFunction[r]![c]) continue
      drawAlignmentPattern(modules, isFunction, r, c)
    }
  }

  // Reserve format bits before placing data
  drawFormatBits(modules, isFunction, 0)

  // Place data bits in zig-zag order
  let bitIndex = 0
  const totalBits = allCodewords.length * 8
  for (let right = spec.size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5
    for (let vert = 0; vert < spec.size; vert++) {
      for (let j = 0; j < 2; j++) {
        const c = right - j
        const upward = ((right + 1) & 2) === 0
        const r = upward ? spec.size - 1 - vert : vert
        if (!isFunction[r]![c] && bitIndex < totalBits) {
          const cw = allCodewords[bitIndex >> 3]!
          const bit = ((cw >> (7 - (bitIndex & 7))) & 1) === 1
          modules[r]![c] = bit
          bitIndex++
        }
      }
    }
  }

  // Pick best mask
  let bestMask = 0
  let bestScore = Infinity
  for (let mask = 0; mask < 8; mask++) {
    const candidate = modules.map((row, r) =>
      row.map((val, c) =>
        isFunction[r]![c] ? val : val !== maskCondition(mask, r, c)
      )
    )
    const candidateFn = isFunction.map((row) => [...row])
    drawFormatBits(candidate, candidateFn, mask)
    const score = penaltyScore(candidate)
    if (score < bestScore) {
      bestScore = score
      bestMask = mask
    }
  }

  for (let r = 0; r < spec.size; r++) {
    for (let c = 0; c < spec.size; c++) {
      if (!isFunction[r]![c] && maskCondition(bestMask, r, c)) {
        modules[r]![c] = !modules[r]![c]
      }
    }
  }
  drawFormatBits(modules, isFunction, bestMask)

  return modules
}
