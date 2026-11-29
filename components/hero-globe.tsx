/* eslint-disable */
// Globe Study 2 — Originkit. Adapted for the Media Forge hero:
// - transparent, sized by its parent (no fixed min size)
// - purely decorative: no pointer input (drag, wheel, pins and cursor light removed)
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
}: {
  className?: string
  /** RGB of the type and dots */
  ink?: [number, number, number]
  drift?: number
  density?: number
  glyphSize?: number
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

    let raf = 0
    let running = false
    let onScreen = true
    let last = performance.now()
    let clock = 0
    let spin = 2.1
    // fixed view from slightly below the equator; the CSS rotation adds the axial lean
    const ct = Math.cos(-0.36)
    const st = Math.sin(-0.36)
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
      const cx = cw / 2
      const cy = ch / 2
      const R = u * 0.44
      const fs = u * 0.0275 * glyphSize * 1.4

      spin += 0.16 * drift * dt * speed
      const cs = Math.cos(spin)
      const sn = Math.sin(spin)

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
        if (!nd.land) {
          sea.push(px, py, Math.min(0.999, z2))
          continue
        }
        if (!nd.c) {
          soil.push(px, py, Math.min(0.999, z2))
          continue
        }
        const tx0 = -Math.sin(nd.lon)
        const tz0 = Math.cos(nd.lon)
        const tx1 = tx0 * cs - tz0 * sn
        const tz1 = tx0 * sn + tz0 * cs
        const ang = Math.round(Math.atan2(tz1 * st, tx1) / QA) * QA
        const b = Math.min(7, Math.max(0, (Math.min(0.999, z2) * 7.99) | 0))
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

      raf = requestAnimationFrame(render)
    }

    const start = () => {
      if (running || !onScreen || document.hidden) return
      running = true
      last = performance.now()
      raf = requestAnimationFrame(render)
    }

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
    }
  }, [ink, drift, density, glyphSize])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={className}
      style={{ display: "block", pointerEvents: "none" }}
    />
  )
}
