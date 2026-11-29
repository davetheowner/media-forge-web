/* eslint-disable */
// Globe Study 2 — Originkit. Adapted for the Media Forge hero:
// - transparent, sized by its parent (no fixed min size)
// - wheel zoom off (it hijacked page scroll), drag-to-spin and click pins kept
// - stops drawing when off-screen or the tab is hidden
"use client"

import { useEffect, useRef } from "react"
import { LAND_B64, LAND_MASK_H as MH, LAND_MASK_W as MW } from "@/lib/globe-land"

const MAX_DPR = 2
const FACE = 'var(--font-mono), ui-monospace, "SFMono-Regular", Menlo, monospace'
const QA = Math.PI / 36 // 5 degrees, so the type does not shimmer between frames
const ASCII = ["*", "+", "x", "#", "o", "~", "=", "-"]

const clampN = (v: number, lo: number, hi: number) => (v < lo ? lo : v > hi ? hi : v)

type Node = { lat: number; lon: number; land: boolean; c: boolean }
const DEFAULT_INK: [number, number, number] = [228, 230, 235]

export function HeroGlobe({
  className = "",
  ink = DEFAULT_INK,
  drift = 2.1,
  density = 1.36,
  glyphSize = 0.7,
  pinsMax = 6,
}: {
  className?: string
  /** RGB of the type and dots */
  ink?: [number, number, number]
  drift?: number
  density?: number
  glyphSize?: number
  pinsMax?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const speed = reduceMotion ? 0 : 2

    // ---- land mask ----
    const bin = atob(LAND_B64)
    const land = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) land[i] = bin.charCodeAt(i)
    const isLand = (lon: number, lat: number) => {
      const gx = Math.floor(((lon + 180) / 360) * MW)
      const gy = Math.floor(((90 - lat) / 180) * MH)
      if (gx < 0 || gx >= MW || gy < 0 || gy >= MH) return false
      const b = gy * MW + gx
      return ((land[b >> 3] >> (b & 7)) & 1) === 1
    }

    // ---- sphere nodes ----
    const nodes: Node[] = []
    {
      const step = 3.05 / density
      let run = 0
      let sea3 = 0
      for (let lat = -86; lat <= 86; lat += step) {
        const rl = Math.cos((lat * Math.PI) / 180)
        const n = Math.max(1, Math.round(98 * density * rl))
        for (let i = 0; i < n; i++) {
          const lon = -180 + (360 * i) / n
          const l = isLand(lon, lat)
          if (!l && sea3++ % 2) continue // half the ocean carries the whole sphere
          const glyph = l && run++ % 2 === 0
          nodes.push({ lat: (lat * Math.PI) / 180, lon: (lon * Math.PI) / 180, land: l, c: glyph })
        }
      }
    }

    const rgb = ink.join(",")
    const tone = (a: number) => "rgba(" + rgb + "," + clampN(a, 0, 1).toFixed(3) + ")"

    // ---- pointer ----
    const ptr = { on: 0, x: -1e9, y: -1e9, dragging: 0, dx: 0, dy: 0, moved: 0, click: 0 }
    const pins: { lat: number; lon: number; t: number }[] = []
    const view = { cx: 0, cy: 0, R: 1, cs: 1, sn: 0, ct: 1, st: 0 }

    const unproject = (px: number, py: number) => {
      const x1 = (px - view.cx) / view.R
      const y2 = (view.cy - py) / view.R
      const q = 1 - x1 * x1 - y2 * y2
      if (q <= 0.002) return null
      const z2 = Math.sqrt(q)
      const y0 = y2 * view.ct + z2 * view.st
      const z1 = -y2 * view.st + z2 * view.ct
      const x0 = x1 * view.cs + z1 * view.sn
      const z0 = -x1 * view.sn + z1 * view.cs
      return { lat: Math.asin(clampN(y0, -1, 1)), lon: Math.atan2(z0, x0) }
    }

    let raf = 0
    let running = false
    let onScreen = true
    let last = performance.now()
    let clock = 0
    let spin = 2.1
    let vel = 0.16
    let tilt = -0.36
    let vtilt = 0
    let seenClick = 0
    const sea: number[] = []
    const soil: number[] = []
    const land8: number[][] = []

    const render = (now: number) => {
      if (!onScreen || document.hidden) {
        running = false
        return
      }
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      clock += dt * speed

      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      const cw = canvas.clientWidth || 1
      const ch = canvas.clientHeight || 1
      const bw = Math.max(1, Math.round(cw * dpr))
      const bh = Math.max(1, Math.round(ch * dpr))
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw
        canvas.height = bh
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)

      const u = Math.min(cw, ch)
      const hv = ptr.on ? 1 : 0
      const cx = cw / 2
      const cy = ch / 2
      const R = u * 0.44
      const fs = u * 0.0275 * glyphSize * 1.4

      if (ptr.dragging) {
        const dspin = (ptr.dx * u) / R
        const dtilt = (-ptr.dy * u) / R
        ptr.dx = 0
        ptr.dy = 0
        spin += dspin
        tilt = clampN(tilt + dtilt, -1.15, 1.15)
        const k = Math.min(1, dt / 0.07)
        const inv = 1 / Math.max(dt, 1 / 240)
        vel += (clampN(dspin * inv, -9, 9) - vel) * k
        vtilt += (clampN(dtilt * inv, -9, 9) - vtilt) * k
      } else {
        const idle = 0.16 * drift * (hv > 0 ? 0.28 : 1)
        vel += (idle - vel) * Math.min(1, (dt * speed) / 0.9)
        vtilt *= Math.exp(-dt * speed * 6.6)
        tilt = clampN(tilt + vtilt * dt * speed, -1.15, 1.15)
        tilt += (-0.36 - tilt) * Math.min(1, (dt * speed) / 4)
        spin += vel * dt * speed
      }

      if (ptr.click !== seenClick) {
        seenClick = ptr.click
        const g = unproject(ptr.x, ptr.y)
        if (g && pinsMax > 0) {
          pins.push({ lat: g.lat, lon: g.lon, t: clock })
          while (pins.length > pinsMax) pins.shift()
        }
      }

      const cs = Math.cos(spin)
      const sn = Math.sin(spin)
      const ct = Math.cos(tilt)
      const st = Math.sin(tilt)
      Object.assign(view, { cx, cy, R, cs, sn, ct, st })

      // a soft pool of light under the cursor
      const lx = hv && !ptr.dragging ? ptr.x : -1e9
      const ly = hv && !ptr.dragging ? ptr.y : -1e9
      const lr = u * 0.2
      const lr2 = lr * lr

      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      sea.length = 0
      soil.length = 0
      for (let bi = 0; bi < 8; bi++) if (land8[bi]) land8[bi].length = 0

      for (let i = 0; i < nodes.length; i++) {
        const nd = nodes[i]
        const cl = Math.cos(nd.lat)
        const x0 = cl * Math.cos(nd.lon)
        const y0 = Math.sin(nd.lat)
        const z0 = cl * Math.sin(nd.lon)
        const x1 = x0 * cs - z0 * sn
        const z1 = x0 * sn + z0 * cs
        const y2 = y0 * ct - z1 * st
        const z2 = y0 * st + z1 * ct
        if (z2 <= 0.02) continue

        const px = cx + x1 * R
        const py = cy - y2 * R
        const ddx = px - lx
        const ddy = py - ly
        const d2 = ddx * ddx + ddy * ddy
        const glow = d2 < lr2 ? 1 - Math.sqrt(d2) / lr : 0
        if (!nd.land) {
          sea.push(px, py, Math.min(0.999, z2 + glow * 0.55))
          continue
        }
        if (!nd.c) {
          soil.push(px, py, Math.min(0.999, z2 + glow * 0.55))
          continue
        }
        const tx0 = -Math.sin(nd.lon)
        const tz0 = Math.cos(nd.lon)
        const tx1 = tx0 * cs - tz0 * sn
        const tz1 = tx0 * sn + tz0 * cs
        const ang = Math.round(Math.atan2(tz1 * st, tx1) / QA) * QA
        const b = Math.min(7, Math.max(0, (Math.min(0.999, z2 + glow * 0.6) * 7.99) | 0))
        ;(land8[b] || (land8[b] = [])).push(px, py, ang, i)
      }

      // sea and land as a halftone, six depth passes each
      const dmin = Math.max(0.7, u * 0.0029)
      const dots = (list: number[], baseA: number, gain: number, grow: number) => {
        for (let lvl = 0; lvl < 6; lvl++) {
          const z = (lvl + 0.5) / 6
          const dsz = dmin * grow * (0.55 + 0.75 * z)
          ctx.fillStyle = tone(baseA + gain * z)
          ctx.beginPath()
          for (let q = 0; q < list.length; q += 3) {
            const lv = list[q + 2] >= 1 ? 5 : (list[q + 2] * 6) | 0
            if (lv !== lvl) continue
            ctx.rect(list[q] - dsz / 2, list[q + 1] - dsz / 2, dsz, dsz)
          }
          ctx.fill()
        }
      }
      dots(sea, 0.1, 0.22, 1.0)
      dots(soil, 0.3, 0.42, 1.7)

      // land glyphs: eight size buckets, so ctx.font is set eight times per frame
      const asciiIdx = Math.floor(clock * 6) % ASCII.length
      for (let bi = 0; bi < 8; bi++) {
        const arr = land8[bi]
        if (!arr || !arr.length) continue
        const zb = (bi + 0.5) / 8
        ctx.font = "600 " + (fs * (0.42 + 0.58 * zb)).toFixed(2) + "px " + FACE
        ctx.fillStyle = tone(0.22 + 0.72 * Math.pow(zb, 0.6))
        for (let t = 0; t < arr.length; t += 4) {
          ctx.save()
          ctx.translate(arr[t], arr[t + 1])
          ctx.rotate(arr[t + 2])
          ctx.fillText(ASCII[(arr[t + 3] + asciiIdx) % ASCII.length], 0, 0)
          ctx.restore()
        }
      }

      // pins ride the surface they were dropped on
      for (const pn of pins) {
        const pcl = Math.cos(pn.lat)
        const ax = pcl * Math.cos(pn.lon)
        const ay = Math.sin(pn.lat)
        const az = pcl * Math.sin(pn.lon)
        const bx1 = ax * cs - az * sn
        const bz1 = ax * sn + az * cs
        const by2 = ay * ct - bz1 * st
        const bz2 = ay * st + bz1 * ct
        if (bz2 <= 0.02) continue
        const ppx = cx + bx1 * R
        const ppy = cy - by2 * R
        const age = clock - pn.t
        const pop = Math.min(1, age / 0.22)
        const rr2 = u * 0.016 * (0.4 + 0.6 * pop) * (0.55 + 0.45 * bz2)
        ctx.beginPath()
        ctx.arc(ppx, ppy, rr2, 0, Math.PI * 2)
        ctx.strokeStyle = tone(0.3 + 0.55 * bz2)
        ctx.lineWidth = Math.max(0.7, u * 0.0022)
        ctx.stroke()
        ctx.beginPath()
        ctx.arc(ppx, ppy, Math.max(0.7, rr2 * 0.22), 0, Math.PI * 2)
        ctx.fillStyle = tone(0.45 + 0.55 * bz2)
        ctx.fill()
        if (age < 0.9) {
          const w2 = 1 - age / 0.9
          ctx.beginPath()
          ctx.arc(ppx, ppy, rr2 + (1 - w2) * u * 0.05, 0, Math.PI * 2)
          ctx.strokeStyle = tone(0.55 * w2 * w2)
          ctx.lineWidth = Math.max(0.6, u * 0.0016)
          ctx.stroke()
        }
      }

      raf = requestAnimationFrame(render)
    }

    const start = () => {
      if (running || !onScreen || document.hidden) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(render)
    }

    // ---- input ----
    let lastX = 0
    let lastY = 0
    let rot = 0 // CSS rotation of the canvas, refreshed when the pointer arrives
    const localPoint = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      if (r.width <= 0 || r.height <= 0) return null
      // undo the CSS rotation of the wrapper: work in the canvas' own frame
      const ox = e.clientX - (r.left + r.width / 2)
      const oy = e.clientY - (r.top + r.height / 2)
      const a = -rot
      const rx = ox * Math.cos(a) - oy * Math.sin(a)
      const ry = ox * Math.sin(a) + oy * Math.cos(a)
      return { x: rx + canvas.clientWidth / 2, y: ry + canvas.clientHeight / 2 }
    }
    const onEnter = (e: PointerEvent) => {
      rot = rotationOf(canvas)
      track(e)
    }
    const track = (e: PointerEvent) => {
      const p = localPoint(e)
      if (!p) return
      ptr.on = 1
      if (ptr.dragging) {
        const u = Math.min(canvas.clientWidth, canvas.clientHeight) || 1
        ptr.dx += (p.x - lastX) / u
        ptr.dy += (p.y - lastY) / u
        ptr.moved = 1
      }
      ptr.x = p.x
      ptr.y = p.y
      lastX = p.x
      lastY = p.y
    }
    const onDown = (e: PointerEvent) => {
      rot = rotationOf(canvas)
      const p = localPoint(e)
      if (!p) return
      ptr.dragging = 1
      ptr.moved = 0
      ptr.x = lastX = p.x
      ptr.y = lastY = p.y
      try {
        canvas.setPointerCapture(e.pointerId)
      } catch {}
    }
    const onUp = () => {
      if (ptr.dragging && !ptr.moved) ptr.click++
      ptr.dragging = 0
    }
    const onLeave = () => {
      if (!ptr.dragging) ptr.on = 0
    }

    canvas.addEventListener("pointermove", track)
    canvas.addEventListener("pointerenter", onEnter)
    canvas.addEventListener("pointerleave", onLeave)
    canvas.addEventListener("pointerdown", onDown)
    window.addEventListener("pointerup", onUp)
    window.addEventListener("pointercancel", onUp)

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting
      start()
    })
    io.observe(canvas)
    const onVis = () => start()
    document.addEventListener("visibilitychange", onVis)

    start()

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener("visibilitychange", onVis)
      canvas.removeEventListener("pointermove", track)
      canvas.removeEventListener("pointerenter", onEnter)
      canvas.removeEventListener("pointerleave", onLeave)
      canvas.removeEventListener("pointerdown", onDown)
      window.removeEventListener("pointerup", onUp)
      window.removeEventListener("pointercancel", onUp)
    }
  }, [ink, drift, density, glyphSize, pinsMax])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className}
      style={{ display: "block", touchAction: "pan-y", userSelect: "none", WebkitUserSelect: "none" }}
    />
  )
}

// Rotation (radians) applied by CSS transforms on the element's ancestors.
function rotationOf(el: Element): number {
  let a = 0
  let node: Element | null = el
  while (node && node !== document.body) {
    const t = getComputedStyle(node).transform
    if (t && t !== "none") {
      const m = t.match(/matrix\(([^)]+)\)/)
      if (m) {
        const [ma, mb] = m[1].split(",").map(Number)
        a += Math.atan2(mb, ma)
      }
    }
    node = node.parentElement
  }
  return a
}
