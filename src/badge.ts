/** The ID card hangs from the top edge like a pendulum. Scrolling nudges it; you can also grab it. */
export class Badge {
  private angle = 0.16
  private speed = 0
  private tilt = 0
  private held = false
  private el: HTMLElement
  private card: HTMLElement

  constructor(el: HTMLElement) {
    this.el = el
    this.card = el.querySelector<HTMLElement>('.card')!
    this.card.addEventListener('pointerdown', (e) => {
      this.held = true
      this.card.setPointerCapture(e.pointerId)
    })
    this.card.addEventListener('pointermove', (e) => {
      if (!this.held) return
      const box = this.el.parentElement!.getBoundingClientRect()
      const x = e.clientX - (box.left + this.el.offsetLeft + this.el.offsetWidth / 2)
      const y = Math.max(60, e.clientY - box.top)
      const next = Math.max(-1, Math.min(1, Math.atan2(-x, y)))
      this.speed = (next - this.angle) * 30
      this.angle = next
    })
    const drop = () => (this.held = false)
    this.card.addEventListener('pointerup', drop)
    this.card.addEventListener('pointercancel', drop)
  }

  /** dt in seconds, scrolled in pixels since the last frame, look from -1 to 1. */
  step(dt: number, scrolled: number, look: number) {
    if (!this.held) {
      this.speed += (-this.angle * 26 - this.speed * 1.7) * dt + Math.max(-60, Math.min(60, scrolled)) * 0.0035
      this.angle = Math.max(-0.9, Math.min(0.9, this.angle + this.speed * dt))
    }
    this.tilt += (look * 14 - this.speed * 9 - this.tilt) * Math.min(1, dt * 6)
    this.el.style.transform = `rotate(${this.angle.toFixed(4)}rad)`
    this.card.style.transform = `perspective(900px) rotateY(${this.tilt.toFixed(2)}deg)`
  }
}
