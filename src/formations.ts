/**
 * Every arrangement of the same 256 blocks.
 * sample(i, p, t, o) places block i at scroll progress p (0..1) and time t (seconds).
 */
export const COUNT = 256

export type Pose = {
  x: number; y: number; z: number
  rx: number; ry: number; rz: number
  sx: number; sy: number; sz: number
  /** 0 = body colour, 1 = the tomato block to look at */
  hot: number
}

export type Label = { block: number; text: string; from?: number; to?: number; hot?: boolean; dx?: number; dy?: number }

export type Formation = {
  sample(i: number, p: number, t: number, o: Pose): void
  color: string
  /** Rough size of the shape in block units, used to fit it to the space available. */
  width: number
  height: number
  /** Where it sits on wide screens: -1 left, 0 middle, 1 right. */
  side: number
  /** Share of screen height it moves up (+) or down (-) on wide screens. */
  lift?: number
  /** Fraction of the available space it fills. */
  fill?: number
  /** Share of the screen width it may fill on phones. */
  narrowFill?: number
  yaw: [number, number]
  pitch: [number, number]
  edges?: [number, number][]
  /** Scroll progress at which the lines appear. */
  edgesFrom?: number
  labels?: Label[]
}

const TAU = Math.PI * 2
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a: number, b: number, v: number) => {
  const k = clamp((v - a) / (b - a))
  return k * k * (3 - 2 * k)
}
const mix = (a: number, b: number, k: number) => a + (b - a) * k
/** Stable pseudo-random number per block. */
const rnd = (i: number, s = 1) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453
  return v - Math.floor(v)
}
const put = (
  o: Pose, x: number, y: number, z: number,
  sx = 0.94, sy = sx, sz = sx, hot = 0, rx = 0, ry = 0, rz = 0,
) => {
  o.x = x; o.y = y; o.z = z; o.sx = sx; o.sy = sy; o.sz = sz
  o.hot = hot; o.rx = rx; o.ry = ry; o.rz = rz
}

/* 0 and 1. A solid block of 8 x 8, 4 layers deep, that opens into the layers of an app. */
const REQUEST = 71
const layersAt = (i: number, open: number, o: Pose) => {
  const layer = i >> 6
  const y = (layer - 1.5) * (1 + open * 2.3)
  put(o, (i & 7) - 3.5, y, ((i >> 3) & 7) - 3.5, 0.94, 0.94 * (1 - open * 0.55), 0.94)
  if (i === REQUEST) o.hot = 1
}

const sealed: Formation = {
  sample: (i, p, t, o) => {
    layersAt(i, 0, o)
    const breathe = 1 + 0.035 * (1 + Math.sin(t * 0.9)) + p * 0.12
    o.x *= breathe; o.y *= breathe; o.z *= breathe
  },
  color: '#d5ebc2', width: 11.5, height: 9, side: 0.3, lift: 0.1, fill: 0.74, narrowFill: 0.84,
  yaw: [-0.62, 0.5], pitch: [0.5, 0.42],
}

/** Which of the four steps is in focus, gliding between whole numbers. */
export const STEPS = 4
const focus = (p: number) => smooth(0.22, 0.29, p) + smooth(0.47, 0.54, p) + smooth(0.72, 0.79, p)

const opened: Formation = {
  sample: (i, p, _t, o) => {
    layersAt(i, smooth(0, 0.07, p), o)
    const at = focus(p)
    if (i === REQUEST) {
      // The problem being fixed sits on the front edge of the layer in focus.
      const k = smooth(0.04, 0.09, p)
      o.x = mix(o.x, 1.5, k)
      o.y = mix(o.y, 5.55 - at * 3.3, k)
      o.z = mix(o.z, 4.1, k)
      o.sy = mix(o.sy, 0.94, k)
      return
    }
    const on = clamp(1 - Math.abs(3 - (i >> 6) - at)) * smooth(0.04, 0.09, p)
    o.z += on * 1.6
    o.sy = mix(o.sy, 0.94, on)
  },
  color: '#1d6b48', width: 14, height: 14.5, side: -1,
  yaw: [0.6, 0.42], pitch: [0.42, 0.34],
  labels: [
    { block: 248, text: 'Interface', from: 0.05, dx: -34 },
    { block: 184, text: 'Network', from: 0.055, dx: -34 },
    { block: 120, text: 'Data', from: 0.06, dx: -34 },
    { block: 56, text: 'Delivery', from: 0.065, dx: -34 },
  ],
}

/* South India in 252 blocks, from Natural Earth coastline data, with a four-block pin on Bengaluru. */
const MAP = [
  '.........#.............',
  '.........####..........',
  '........#####.......###',
  '........######.....###.',
  '......#########..####..',
  '.....###############...',
  '...###############.....',
  '..################.....',
  '.###############.......',
  '.#############.........',
  '.############..........',
  '.############..........',
  '.############..........',
  '.############..........',
  '..###########..........',
  '..############.........',
  '..###########..........',
  '...##########..........',
  '...#########...........',
  '....#########..........',
  '....#########..........',
  '.....######............',
  '.....######............',
  '.....######............',
  '......###..............',
  '......###..............',
]
const land = MAP.flatMap((r, z) => [...r].flatMap((c, x) => (c === '#' ? [[x, z] as const] : [])))
const HOME = [7, 15] as const
const map: Formation = {
  sample: (i, p, t, o) => {
    const S = 0.56
    if (i >= 252) {
      const n = i - 252
      const drop = (1 - smooth(0.1 + n * 0.06, 0.35 + n * 0.06, p)) * 5
      put(o, (HOME[0] - 10) * S, 0.75 + n * 0.62 + drop, (HOME[1] - 12.5) * S, n ? 0.56 : 0.34, 0.56, n ? 0.56 : 0.34, 1)
      return
    }
    const [x, z] = land[i]
    // Ripples spread from Bengaluru across the map.
    const r = Math.hypot(x - HOME[0], z - HOME[1])
    const wave = Math.exp(-((r - ((t * 4) % 24)) ** 2) * 0.25) * smooth(0.3, 0.5, p)
    const h = 0.42 + rnd(i, 8) * 0.22 + wave * 0.75
    put(o, (x - 10) * S, h / 2, (z - 12.5) * S, 0.52, h, 0.52)
  },
  color: '#1d6b48', width: 14, height: 13.5, side: 1,
  yaw: [-0.45, 0.12], pitch: [0.75, 0.95],
  labels: [{ block: 255, text: 'Bengaluru', from: 0.45, hot: true, dy: -30 }],
}

/* Merkle tree: 1 + 2 + 4 ... + 128 = 255 nodes, plus the signature over the root. */
const RING = [0, 0.95, 1.55, 2.3, 3.15, 4.05, 5, 6.1]
const CHANGED = 127 + 30
const onProof = new Set<number>()
for (let n = CHANGED; ; n = (n - 1) >> 1) { onProof.add(n); if (n === 0) break }
const levelOf = (i: number) => 31 - Math.clz32(i + 1)

const checks: Formation = {
  sample: (i, p, t, o) => {
    // APKsherlock: a sealed app with a scan passing through it.
    const e = smooth(0.2 + rnd(i, 6) * 0.1, 0.42 + rnd(i, 6) * 0.1, p)
    const col = i & 7
    const ax = (col - 3.5) * 1.05
    const ay = ((i >> 6) - 1.5) * 1.05
    const az = (((i >> 3) & 7) - 3.5) * 1.05
    const scan = clamp(1 - Math.abs(ax - Math.sin(t * 1.1) * 4.2) * 0.9)
    if (e === 0) return put(o, ax, ay, az, 0.94, 0.94, 0.94, scan)

    // MerkleTrust: the same blocks as a tree of hashes.
    const q = (p - 0.52) / 0.44
    if (i === 255) {
      put(o, 0, 6.35 + 0.8 * (1 - smooth(0.8, 1, q)), 0, 1.7, 0.22, 1.7, 0, 0, Math.PI / 4)
    } else {
      const l = levelOf(i)
      const j = i + 1 - (1 << l)
      const a = ((j + 0.5) / (1 << l)) * TAU
      const lit = onProof.has(i) ? smooth((7 - l) * 0.11, (7 - l) * 0.11 + 0.08, q) : 0
      const s = mix(1.05, 0.3, l / 7) * (1 + lit * (l === 7 ? 0.7 : 0.22))
      const leaf = l === 7
      put(o, Math.cos(a) * RING[l], 5 - l * 1.45, Math.sin(a) * RING[l], leaf ? s * 0.8 : s, leaf ? s * 2 : s, leaf ? s * 0.8 : s, lit, 0, -a)
    }
    if (e < 1) {
      const lift = Math.sin(e * Math.PI)
      o.x = mix(ax, o.x, e) * (1 + lift * 0.35); o.y = mix(ay, o.y, e); o.z = mix(az, o.z, e) * (1 + lift * 0.35)
      o.sx = mix(0.94, o.sx, e); o.sy = mix(0.94, o.sy, e); o.sz = mix(0.94, o.sz, e)
      o.ry *= e; o.hot = mix(scan, o.hot, e)
    }
  },
  color: '#0f3d2c', width: 13, height: 14.5, side: 1,
  yaw: [0.8, -0.25], pitch: [0.36, 0.2],
  edges: Array.from({ length: 254 }, (_, k): [number, number] => [k + 1, k >> 1]),
  edgesFrom: 0.5,
  labels: [
    { block: 60, text: 'APKsherlock', to: 0.22, dy: 60 },
    { block: CHANGED, text: 'One changed file', from: 0.56, hot: true, dy: 40 },
    { block: 0, text: 'MerkleTrust', from: 0.88, dx: 78 },
  ],
}

/* Eight pitch decks become the three parts of the platform: a pitch slide (80), books (96) and a chat (80). */
const chat: [number, number, number][] = []
for (let y = 0; y < 6; y++) for (let x = 0; x < 10; x++) if (!((x === 0 || x === 9) && (y === 0 || y === 5))) chat.push([x, y, 0])
chat.push([2, -1, 0], [3, -1, 0], [2, -2, 0])
for (let y = 0; y < 4; y++) for (let x = 0; x < 6; x++) if (!((x === 0 || x === 5) && (y === 0 || y === 3))) chat.push([x + 5.5, y - 4.4, 1])
chat.push([9.5, -5.4, 1])
const BARS = [2, 3, 5, 6]

const platform: Formation = {
  sample: (i, p, t, o) => {
    const d = i >> 5
    const k = i & 31
    const ax = ((k & 7) - 3.5) * 1.02 + (3.5 - d) * 0.55
    const ay = (1.5 - (k >> 3)) * 1.02 + (d - 3.5) * 0.42
    const az = (3.5 - d) * 1.5
    const e = smooth(0.05 + rnd(i, 4) * 0.12, 0.42 + rnd(i, 4) * 0.12, p)
    let bx, by, bz, sx, sy, sz, hot = 0, ry = 0
    if (i < 80) {
      const x = i % 10
      const y = Math.floor(i / 10)
      const bar = x % 2 === 1 && x < 9 && y > 0 && y <= BARS[(x - 1) / 2]
      bx = -3.9 + (x - 4.5) * 0.66; by = 1.2 + y * 0.66; bz = bar ? 0.55 : 0
      sx = sy = 0.62; sz = bar ? 0.9 : 0.24; hot = bar ? 1 : 0
    } else if (i < 176) {
      const n = i - 80
      const book = Math.floor(n / 24)
      const c = n % 24
      ry = [0.12, -0.2, 0.08, -0.34][book]
      const x = ((c % 6) - 2.5) * 0.98
      const z = (Math.floor(c / 6) - 1.5) * 0.98
      bx = x * Math.cos(ry) + z * Math.sin(ry) - 0.4
      bz = -x * Math.sin(ry) + z * Math.cos(ry)
      by = -5.6 + book * 0.95; sx = sz = 0.95; sy = 0.72; hot = book === 3 ? 1 : 0
    } else {
      const [x, y, reply] = chat[i - 176]
      bx = 3.7 + (x - 4.5) * 0.66; by = 2.9 + y * 0.66 + (reply ? Math.sin(t * 1.4) * 0.07 : 0); bz = reply ? 0.7 : 0
      sx = sy = 0.62; sz = 0.5; hot = reply
    }
    put(
      o, mix(ax, bx, e), mix(ay, by, e), mix(az, bz, e) + Math.sin(e * Math.PI) * 2.4,
      mix(0.96, sx, e), mix(0.96, sy, e), mix(0.16, sz, e), hot * smooth(0.45, 0.6, p), 0, ry * e,
    )
  },
  color: '#0f3d2c', width: 15.5, height: 14.5, side: -1,
  yaw: [0.5, 0.2], pitch: [0.3, 0.2],
  labels: [
    { block: 75, text: 'Pitch decks', from: 0.55, dy: -26 },
    { block: 80 + 72 + 21, text: 'Courses', from: 0.6, dy: 66, dx: 6 },
    { block: 176 + 52, text: 'Forum', from: 0.65, dy: -26 },
  ],
}

/* Laptop: 16 x 8 base, 16 x 8 screen, two RAM blocks. */
const RAM = new Set([3 * 16 + 9, 3 * 16 + 10])
const laptop: Formation = {
  sample: (i, p, _t, o) => {
    const col = (i & 15) - 7.5
    const row = (i >> 4) & 7
    if (i < 128) {
      put(o, col * 0.8, -3, (row - 3.5) * 0.98 + 0.6, 0.76, 0.5, 0.93)
      if (RAM.has(i)) {
        const up = smooth(0.45, 0.85, p)
        o.hot = smooth(0.25, 0.4, p)
        o.y += up * 3.2
        o.sy = mix(0.5, 0.8, up)
      }
      return
    }
    const open = mix(0.12, 1.92, smooth(0, 0.42, p)) // hinge angle
    const r = row * 0.98 + 0.75
    put(o, col * 0.8, -2.75 + Math.sin(open) * r, -3.5 + Math.cos(open) * r, 0.76, 0.26, 0.93, 0, -open)
  },
  color: '#d5ebc2', width: 14.5, height: 11, side: 1,
  yaw: [-0.75, -0.42], pitch: [0.55, 0.36],
  labels: [{ block: 3 * 16 + 10, text: 'RAM', from: 0.5, hot: true, dx: 44 }],
}

/* Chair (192 blocks) landing on an AR placement ring (64 blocks). */
const chair: Formation = {
  sample: (i, p, _t, o) => {
    if (i >= 192) {
      const k = i - 192
      const a = (k / 64) * TAU + p * 0.6
      const r = mix(8.2, 6.1, smooth(0, 0.6, p))
      put(o, Math.cos(a) * r, -5.6, Math.sin(a) * r, 0.24, 0.14, k % 16 < 12 ? 0.62 : 0.06, 1, 0, -a)
      return
    }
    const drop = (1 - smooth(0.1, 0.65, p)) * 3.4
    if (i < 64) {
      put(o, ((i & 7) - 3.5) * 0.8, -0.6 + drop, ((i >> 3) - 3.5) * 0.8, 0.76, 0.6, 0.76)
    } else if (i < 144) {
      const k = i - 64
      const y = Math.floor(k / 8)
      put(o, ((k & 7) - 3.5) * 0.8, 0.2 + y * 0.58 + drop, -3.1 - y * 0.12, 0.76, 0.54, 0.4)
    } else {
      const k = i - 144
      const n = Math.floor(k / 12) // four legs of twelve
      const h = k % 12
      put(o, (n & 1 ? 1 : -1) * 2.75, -1.15 - h * 0.37 + drop, (n & 2 ? 1 : -1) * 2.75, 0.5, 0.35, 0.5)
    }
  },
  color: '#0f3d2c', width: 14, height: 13.5, side: -1,
  yaw: [0.95, -0.35], pitch: [0.32, 0.3],
}

/* A field of peers. A message starts at one and reaches the rest. */
const GOLD = Math.PI * (3 - Math.sqrt(5))
const peer = (i: number) => {
  const r = Math.sqrt(i + 0.5) * 0.53
  return [Math.cos(i * GOLD) * r, Math.sin(i * GOLD) * r, r] as const
}
const meshEdges: [number, number][] = []
for (let i = 1; i < COUNT; i++) {
  const [x, z] = peer(i)
  const near = Array.from({ length: i }, (_, j) => {
    const [a, b] = peer(j)
    return [j, (a - x) ** 2 + (b - z) ** 2] as const
  }).sort((a, b) => a[1] - b[1])
  meshEdges.push([i, near[0][0]])
  if (near[1]) meshEdges.push([i, near[1][0]])
}
const mesh: Formation = {
  sample: (i, _p, t, o) => {
    const [x, z, r] = peer(i)
    const front = (t * 3.2) % 13
    const wave = Math.exp(-((r - front) ** 2) * 1.6)
    const s = i === 0 ? 0.95 : 0.4
    put(o, x, Math.sin(x * 0.4 + 1) * 0.5 + Math.cos(z * 0.5) * 0.5 + wave * 1.1, z, s, s, s, i === 0 ? 1 : clamp(wave * 1.3))
  },
  color: '#d5ebc2', width: 17.5, height: 12, side: -1,
  yaw: [-0.3, 0.5], pitch: [0.72, 0.5],
  edges: meshEdges,
}

/* Eight lanes of commits crossing the whole screen; one is a merged pull request. */
const MERGED = 3 * 32 + 11
const stream: Formation = {
  sample: (i, p, t, o) => {
    const lane = i >> 5
    const k = i & 31
    const speed = 0.7 + rnd(lane, 5) * 0.9
    const span = 40
    let x = ((((k + rnd(i, 2) * 0.55) * (span / 32) + t * speed + p * 9) % span) + span) % span - span / 2
    const w = 0.35 + rnd(i, 7) * 0.75
    const merged = i === MERGED
    if (merged) x = Math.sin(t * 0.25) * 5 // held in view while the rest rush past
    // Shrink at both ends so nothing pops in or out as a lane wraps round.
    const e = clamp((span / 2 - Math.abs(x)) / 1.5)
    put(o, x, (3.5 - lane) * 0.52 + (merged ? 0.5 : 0), merged ? 2.6 : 0, w * e, 0.34 * e, 0.34 * e, merged ? 1 : 0)
    if (merged) { o.sx = 1.3 * e; o.sy = 0.7 * e; o.sz = 0.7 * e }
  },
  color: '#1d6b48', width: 22, height: 5.5, side: 0, lift: 0.2, fill: 1, narrowFill: 2.6,
  yaw: [-0.22, 0.12], pitch: [0.22, 0.12],
  labels: [{ block: MERGED, text: 'Merged', hot: true, dy: -40 }],
}

/* Four steps of 1, 3, 5 and 7 layers of 16 blocks: 16 x 16 = 256. */
const stepOf = (layer: number) => (layer < 1 ? [0, 0] : layer < 4 ? [1, layer - 1] : layer < 9 ? [2, layer - 4] : [3, layer - 9])
const stairs: Formation = {
  sample: (i, p, _t, o) => {
    const [s, h] = stepOf(i >> 4)
    const x = (s - 1.5) * 4 + (i & 3) - 1.5
    const z = ((i >> 2) & 3) - 1.5
    const rise = smooth(s * 0.17, s * 0.17 + 0.25, p)
    put(o, x, h * mix(0.35, 1, rise) - 3.4, z, 0.94, 0.94 * mix(0.35, 1, rise), 0.94, s === 3 ? smooth(0.7, 0.85, p) * (h === 6 ? 1 : 0) : 0)
  },
  color: '#0f3d2c', width: 16.5, height: 12, side: 1,
  yaw: [-0.65, -0.3], pitch: [0.36, 0.28],
  labels: [
    { block: 9, text: '2024', from: 0.05, dy: -34 },
    { block: 3 * 16 + 9, text: '2025', from: 0.25, dy: -34 },
    { block: 8 * 16 + 9, text: '2026', from: 0.45, dy: -34 },
    { block: 15 * 16 + 9, text: '2027', from: 0.65, hot: true, dy: -34 },
  ],
}

/* BASIL in pixels: 75 cells x 3 deep, a 27-block underline and a 4-block full stop. */
const GLYPHS: [string, number][] = [
  ['11110 10001 10001 11110 10001 10001 11110', 5],
  ['01110 10001 10001 11111 10001 10001 10001', 5],
  ['01111 10000 10000 01110 00001 00001 11110', 5],
  ['111 010 010 010 010 010 111', 3],
  ['10000 10000 10000 10000 10000 10000 11111', 5],
]
const cells: [number, number, number, number][] = []
let pen = 0
for (const [rows, w] of GLYPHS) {
  rows.split(' ').forEach((r, y) => [...r].forEach((c, x) => {
    if (c === '1') for (let z = 0; z < 3; z++) cells.push([pen + x, 6 - y, z - 1, 0])
  }))
  pen += w + 1
}
for (let x = 0; cells.length < 252; x++) cells.push([x, -1.6, 0, 0])
for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) cells.push([pen + x, y, 0, 1])

const word: Formation = {
  sample: (i, _p, t, o) => {
    const [x, y, z, hot] = cells[i]
    put(o, x - 14.5, y - 2.5 + Math.sin(t * 1.1 + x * 0.32) * 0.16, z, 0.92, 0.92, 0.92, hot)
  },
  color: '#d5ebc2', width: 31, height: 10, side: 0, lift: 0.17, fill: 0.86, narrowFill: 0.94,
  yaw: [-0.45, 0.06], pitch: [0.12, 0.1],
}

export const formations: Formation[] = [sealed, map, platform, laptop, chair, checks, mesh, stream, opened, stairs, word]
