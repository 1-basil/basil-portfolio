import {
  AmbientLight, BufferAttribute, BufferGeometry, Color, DirectionalLight, DynamicDrawUsage, Euler, Group,
  HemisphereLight, InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, MeshStandardMaterial, PCFShadowMap,
  PerspectiveCamera, Quaternion, Ray, Scene, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { COUNT, formations, type Pose } from './formations'

const HOT = new Color('#f2492a')
const FOV = 26
const DIST = 30
const VIEW_H = 2 * DIST * Math.tan((FOV * Math.PI) / 360)

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (k: number) => k * k * k * (k * (k * 6 - 15) + 10)
const mix = (a: number, b: number, k: number) => a + (b - a) * k
const pose = (): Pose => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, sx: 1, sy: 1, sz: 1, hot: 0 })

/** Where each block sits in the queue when the shape changes, and which way it swings. */
const delay = Float32Array.from({ length: COUNT }, (_, i) => (Math.sin(i * 91.7) * 43758.5) % 1).map(Math.abs)
const swing = Array.from({ length: COUNT }, (_, i) => {
  const a = i * 2.39996
  return new Vector3(Math.cos(a) * 3.2, Math.sin(i * 1.7) * 2.6, 2 + Math.sin(a) * 3)
})
const spin = Float32Array.from({ length: COUNT }, (_, i) => (i % 2 ? 1 : -1) * (Math.PI / 2) * (1 + (i % 3 === 0 ? 1 : 0)))

/** Screen area left free above the words, in pixels. */
export type Room = { top: number; bottom: number }

export type StageState = {
  /** How far each section's words have scrolled up while pinned, in pixels. */
  shift: number[]
  /** Scene index plus how far we are into the next one. */
  at: number
  /** Scroll progress inside each scene. */
  progress: number[]
  time: number
  pointer: { x: number; y: number; on: number }
}

export class Stage {
  private renderer: WebGLRenderer
  private scene = new Scene()
  private camera = new PerspectiveCamera(FOV, 1, 1, 120)
  private group = new Group()
  private blocks: InstancedMesh
  private lines: LineSegments<BufferGeometry, LineBasicMaterial>
  private linePos: BufferAttribute
  private pos = Array.from({ length: COUNT }, () => new Vector3())
  private labels: { scene: number; el: HTMLElement; block: number; from: number; to: number; dx: number; dy: number; w: number }[] = []
  private w = 1
  private h = 1
  private narrow = false
  private rooms: Room[] = []

  constructor(canvas: HTMLCanvasElement, labelRoot: HTMLElement) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    this.renderer.outputColorSpace = SRGBColorSpace
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = PCFShadowMap

    const geo = new RoundedBoxGeometry(1, 1, 1, 3, 0.09)
    this.blocks = new InstancedMesh(geo, new MeshStandardMaterial({ roughness: 0.55, metalness: 0 }), COUNT)
    this.blocks.instanceMatrix.setUsage(DynamicDrawUsage)
    this.blocks.frustumCulled = false
    this.blocks.castShadow = this.blocks.receiveShadow = true
    for (let i = 0; i < COUNT; i++) this.blocks.setColorAt(i, HOT)

    const maxEdges = Math.max(...formations.map((f) => f.edges?.length ?? 0))
    this.linePos = new BufferAttribute(new Float32Array(maxEdges * 6), 3).setUsage(DynamicDrawUsage)
    const lineGeo = new BufferGeometry().setAttribute('position', this.linePos)
    this.lines = new LineSegments(lineGeo, new LineBasicMaterial({ transparent: true, opacity: 0 }))
    this.lines.frustumCulled = false

    const key = new DirectionalLight('#fffaf0', 2.9)
    key.position.set(-9, 15, 14)
    key.castShadow = true
    key.shadow.mapSize.set(1024, 1024)
    Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 })
    key.shadow.normalBias = 0.05
    key.shadow.radius = 3
    const rim = new DirectionalLight('#cbbaf0', 0.35)
    rim.position.set(12, -2, 6)
    this.scene.add(new HemisphereLight('#ffffff', '#6d8f79', 1.5), new AmbientLight('#ffffff', 0.35), key, rim, this.group)
    this.group.add(this.blocks, this.lines)
    this.camera.position.z = DIST

    formations.forEach((f, scene) =>
      f.labels?.forEach((l) => {
        const el = document.createElement('span')
        el.textContent = l.text
        if (l.hot) el.className = 'hot'
        labelRoot.append(el)
        this.labels.push({ scene, el, block: l.block, from: l.from ?? 0, to: l.to ?? 2, dx: l.dx ?? 0, dy: l.dy ?? 0, w: 0 })
      }),
    )
    this.resize()
  }

  resize(rooms = this.rooms) {
    this.rooms = rooms
    const { clientWidth: w, clientHeight: h } = this.renderer.domElement
    this.w = w
    this.h = h
    this.narrow = w <= 800
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.narrow ? 2 : 1.75))
    this.renderer.setSize(w, h, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    for (const l of this.labels) l.w = l.el.offsetWidth
  }

  /** Position and scale that fit a shape beside (wide) or above (narrow) the words. */
  private place(n: number, shift: number) {
    const f = formations[n]
    const viewW = VIEW_H * (this.w / this.h)
    if (this.narrow) {
      const { top, bottom } = this.rooms[n] ?? { top: 60, bottom: this.h * 0.45 }
      const tall = ((bottom - top) / this.h) * VIEW_H * 0.88
      const s = Math.min((viewW * (f.narrowFill ?? 0.82)) / f.width, tall / f.height)
      return { x: 0, y: (0.5 - ((top + bottom) / 2 - shift) / this.h) * VIEW_H, s }
    }
    if (f.side === 0 && this.rooms[n]) {
      // Full-width shapes sit between the menu and the heading, however short the window is.
      const { top, bottom } = this.rooms[n]
      const tall = ((bottom - top) / this.h) * VIEW_H * 0.92
      const s = Math.min((viewW * (f.fill ?? 0.84)) / f.width, tall / f.height)
      return { x: 0, y: (0.5 - ((top + bottom) / 2 - shift) / this.h) * VIEW_H, s }
    }
    const s = Math.min((viewW * 0.5 * (f.fill ?? 0.84)) / f.width, (VIEW_H * 0.8) / f.height)
    return { x: viewW * 0.235 * f.side, y: VIEW_H * (f.lift ?? 0), s }
  }

  private a = pose()
  private b = pose()
  private m = new Matrix4()
  private qa = new Quaternion()
  private qb = new Quaternion()
  private ea = new Euler()
  private v = new Vector3()
  private sv = new Vector3()
  private ray = new Ray()
  private inv = new Matrix4()
  private c = new Color()
  private ca = new Color()
  private cb = new Color()

  render({ at, progress, shift, time, pointer }: StageState) {
    const n = Math.min(Math.floor(at), formations.length - 1)
    const next = Math.min(n + 1, formations.length - 1)
    const f = at - n
    const A = formations[n]
    const B = formations[next]
    const pa = progress[n]
    const pb = progress[next]

    const la = this.place(n, shift[n])
    const lb = this.place(next, shift[next])
    const g = ease(f)
    const yaw = mix(mix(A.yaw[0], A.yaw[1], pa), mix(B.yaw[0], B.yaw[1], pb), g)
    const pitch = mix(mix(A.pitch[0], A.pitch[1], pa), mix(B.pitch[0], B.pitch[1], pb), g)
    this.group.position.set(mix(la.x, lb.x, g), mix(la.y, lb.y, g), 0)
    this.group.scale.setScalar(mix(la.s, lb.s, g))
    this.group.rotation.set(pitch - pointer.y * 0.1 * pointer.on, yaw + Math.sin(time * 0.35) * 0.05 + pointer.x * 0.16 * pointer.on, 0)
    this.group.updateMatrixWorld()

    // Pointer as a ray in the shape's own space: blocks near it get out of the way.
    this.v.set(pointer.x, pointer.y, 0.5).unproject(this.camera).sub(this.camera.position).normalize()
    this.ray.set(this.camera.position, this.v)
    this.ray.applyMatrix4(this.inv.copy(this.group.matrixWorld).invert())
    this.ray.direction.normalize()

    this.ca.set(A.color)
    this.cb.set(B.color)

    for (let i = 0; i < COUNT; i++) {
      const { a, b } = this
      A.sample(i, pa, time, a)
      const d = delay[i] * 0.42
      const k = ease(clamp((f - d) / 0.58))
      const P = this.pos[i]
      this.qa.setFromEuler(this.ea.set(a.rx, a.ry, a.rz))
      let hot = a.hot
      if (k > 0) {
        B.sample(i, pb, time, b)
        const mid = Math.sin(k * Math.PI)
        P.set(mix(a.x, b.x, k), mix(a.y, b.y, k), mix(a.z, b.z, k)).addScaledVector(swing[i], mid)
        this.qb.setFromEuler(this.ea.set(b.rx, b.ry, b.rz))
        this.qa.slerp(this.qb, k)
        this.qb.setFromEuler(this.ea.set(mid * spin[i] * 0.6, mid * spin[i], 0))
        this.qa.multiply(this.qb)
        this.sv.set(mix(a.sx, b.sx, k), mix(a.sy, b.sy, k), mix(a.sz, b.sz, k))
        hot = mix(a.hot, b.hot, k)
      } else {
        P.set(a.x, a.y, a.z)
        this.sv.set(a.sx, a.sy, a.sz)
      }

      if (pointer.on > 0.01) {
        this.ray.closestPointToPoint(P, this.v)
        this.v.subVectors(P, this.v)
        const dist = this.v.length()
        const push = Math.max(0, 1 - dist / 2.4) ** 2 * 1.5 * pointer.on
        if (push > 0) P.addScaledVector(this.v.divideScalar(dist || 1), push)
      }

      this.blocks.setMatrixAt(i, this.m.compose(P, this.qa, this.sv))
      this.blocks.setColorAt(i, this.c.copy(this.ca).lerp(this.cb, k).lerp(HOT, clamp(hot)))
    }
    this.blocks.instanceMatrix.needsUpdate = true
    this.blocks.instanceColor!.needsUpdate = true

    const near = f < 0.5 ? n : next
    const formed = clamp((progress[near] - (formations[near].edgesFrom ?? -1)) * 12)
    this.drawEdges(near, formed * (1 - clamp(Math.min(f, 1 - f) * 5)))
    this.drawLabels(at, progress)
    this.renderer.render(this.scene, this.camera)
  }

  private drawEdges(n: number, show: number) {
    const { edges, color } = formations[n]
    this.lines.visible = !!edges && show > 0
    if (!edges || !show) return
    edges.forEach(([a, b], e) => {
      const p = this.pos[a]
      const q = this.pos[b]
      this.linePos.setXYZ(e * 2, p.x, p.y, p.z)
      this.linePos.setXYZ(e * 2 + 1, q.x, q.y, q.z)
    })
    this.linePos.needsUpdate = true
    this.lines.geometry.setDrawRange(0, edges.length * 2)
    this.lines.material.color.set(color)
    this.lines.material.opacity = 0.45 * show
  }

  private drawLabels(at: number, progress: number[]) {
    for (const l of this.labels) {
      const near = clamp(1 - Math.abs(at - l.scene) * 7)
      const on = near * clamp((progress[l.scene] - l.from) * 14 + (l.from ? 0 : 1)) * clamp((l.to - progress[l.scene]) * 14)
      if (on <= 0) {
        if (l.el.style.opacity !== '0') l.el.style.opacity = '0'
        continue
      }
      this.v.copy(this.pos[l.block]).applyMatrix4(this.group.matrixWorld).project(this.camera)
      const seen = clamp((0.98 - Math.abs(this.v.x)) * 12)
      const k = this.narrow ? 0.6 : 1
      const x = clamp((this.v.x * 0.5 + 0.5) * this.w + l.dx * k - l.w / 2, 8, this.w - l.w - 8)
      const y = (0.5 - this.v.y * 0.5) * this.h + l.dy * k - 13
      l.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`
      l.el.style.opacity = String(on * seen)
    }
  }
}
