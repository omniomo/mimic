// How a conversation plays out: when each entry appears, when someone is typing, and which sound plays when.
// The preview and the exported video use the same timeline.
//
// The rhythm follows real chats, squeezed for video:
// - Every message stays alone long enough to be read, at subtitle pace (20 Latin or 9 Chinese characters a second,
//   Netflix's limits for adult programs), never under 0.9 s and never over 4 s (2.6 s for a comment).
// - The other side starts typing while the viewer is still reading, so "typing…" overlaps the reading time instead of
//   being added to it. Its length grows with the message, but slowly (a square root), and stops at 2.2 s.
// - "ok", "lol", 👍 and the second line of a quick burst come with no typing indicator at all.
// - My messages type out the way thumbs do: letters in short runs with a beat after commas and full stops,
//   whole words once the message gets long (predictive text), Chinese a phrase at a time (as the IME commits it).
// - Small random differences, seeded by the entry id, keep it from ticking like a metronome; the preview and the
//   export get the same ones.
// - Sounds follow what each app does inside an open chat (sound/profile.ts). Nothing plays for "someone is typing".

import { has, isAssistant, isChat, isNoticeKind, projectRules, showsMomentsProfile, visibleEntries } from '../model/rules'
import type { Entry, Kind, Project } from '../model/types'
import type { Cue } from '../sound/board'
import { soundProfile } from '../sound/profile'

export interface Playback {
  revealed: number
  previous: number
  blend: number
  typing: boolean
  composer?: string
  shake?: string
  shakeAngle: number
  /** Screen recordings show the home indicator; screenshots don't. */
  indicator: boolean
  banner?: string
  bannerShown: number
  /** Moments: likers visible per post at this moment (missing = all). */
  likers: Record<string, number>
  stream?: { id: string; chars?: number; pulse: number }
}

/** gain and rate vary a little from cue to cue, so repeated sounds don't come out identical. */
export interface TimedCue { time: number; sound: Cue; seconds?: number; gain?: number; rate?: number }

export const BANNER_HOLD = 3
export const BANNER_SLIDE = 0.3

/** A screenshot: everything shown, resting at the bottom. A trailing notification shows its banner. */
export function stillPlayback(p: Project): Playback {
  const list = visibleEntries(p)
  const last = list[list.length - 1]
  return {
    revealed: list.length, previous: list.length, blend: 1, typing: false, shakeAngle: 0, indicator: false,
    banner: last?.kind === 'notification' ? last.id : undefined, bannerShown: last?.kind === 'notification' ? 1 : 0, likers: {},
  }
}

// MARK: text measures

const Segmenter = (Intl as unknown as { Segmenter?: new (l?: string, o?: { granularity: 'grapheme' }) => { segment(s: string): Iterable<{ segment: string }> } }).Segmenter
const segmenter = Segmenter ? new Segmenter(undefined, { granularity: 'grapheme' }) : undefined

/** What a person sees as characters (an emoji with skin tone is one). */
export const graphemes = (s: string): string[] => (segmenter ? Array.from(segmenter.segment(s), x => x.segment) : [...s])

type Glyph = 'latin' | 'cjk' | 'space' | 'punct' | 'emoji'

function glyphOf(g: string): Glyph {
  if (/^\s+$/.test(g)) return 'space'
  if (/\p{Extended_Pictographic}/u.test(g)) return 'emoji'
  if (/^[\p{P}\p{S}]$/u.test(g)) return 'punct'
  const c = g.codePointAt(0)!
  if ((c >= 0x2e80 && c < 0xa000) || (c >= 0xac00 && c < 0xd7b0) || (c >= 0xf900 && c < 0xfb00)) return 'cjk'
  return 'latin'
}

/** Reading weight: one per Latin character, 2.2 per Chinese / Japanese / Korean character (20 vs 9 a second), 2 per emoji. */
export function weight(text: string): number {
  let w = 0
  for (const g of graphemes(text)) {
    const k = glyphOf(g)
    w += k === 'cjk' ? 2.2 : k === 'emoji' ? 2 : 1
  }
  return w
}

/** Seconds a viewer needs to read a message. */
export const readingTime = (w: number, most = 4) => Math.min(most, Math.max(0.9, 0.45 + w / 20))

/** Seconds to take in something that isn't text. */
const LOOK: Partial<Record<Kind, number>> = { image: 1.4, sticker: 1.0, voice: 1.2, call: 1.1, link: 1.6, file: 1.3, location: 1.4, card: 1.3, snap: 1.1 }

/** How long "typing…" shows before a message from the other side; 0 = it just arrives. */
function typingLead(w: number, burst: boolean) {
  if (w <= 4.5) return 0 // ok, lol, 👍, 在吗
  if (burst && w < 40) return 0
  return Math.min(2.2, 0.35 + 0.26 * Math.sqrt(w))
}

// MARK: randomness that repeats

function seeded(id: string) {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 16777619) }
  let a = h >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
type Rand = () => number
const between = (r: Rand, a: number, b: number) => a + (b - a) * r()
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))

// MARK: my own typing

export interface Typed {
  start: number
  /** Offsets from start, and how many characters show from then on. */
  steps: { at: number; shown: number }[]
  chars: string[]
  /** The composer empties when the message is sent. */
  until: number
}

const PAUSE_AFTER = /[,.!?;:…，。！？；：、]/

/** Keystrokes for one message, as offsets in seconds. Long messages are sped up to fit 2.6 s. */
export function typeOut(chars: string[], r: Rand): { steps: { at: number; shown: number }[]; duration: number } {
  const kinds = chars.map(glyphOf)
  const latin = kinds.filter(k => k === 'latin' || k === 'space').length
  const predictive = latin > 28
  const steps: { at: number; shown: number }[] = []
  let t = 0
  let i = 0
  let words = 0
  while (i < chars.length) {
    const k = kinds[i]
    let n = 1
    let dt: number
    if (k === 'cjk') {
      // The IME commits a phrase at a time.
      const want = Math.round(between(r, 1.6, 4.4))
      while (n < want && i + n < chars.length && kinds[i + n] === 'cjk') n++
      dt = between(r, 0.17, 0.28)
    } else if (k === 'latin' && predictive && words >= 2) {
      // Predictive text: the rest of the word, and its space, in one tap.
      while (i + n < chars.length && kinds[i + n] === 'latin') n++
      if (i + n < chars.length && kinds[i + n] === 'space') n++
      dt = between(r, 0.13, 0.22)
      words++
    } else if (k === 'emoji') dt = between(r, 0.2, 0.32)
    else if (k === 'space') { dt = between(r, 0.06, 0.12); words++ }
    else if (k === 'punct') dt = between(r, 0.08, 0.15)
    else dt = between(r, 0.04, 0.085)
    if (i > 0 && PAUSE_AFTER.test(chars[i - 1])) dt += between(r, 0.08, 0.2)
    if (steps.length) t += dt
    i += n
    steps.push({ at: t, shown: i })
  }
  let duration = t + between(r, 0.12, 0.22)
  const most = 2.6
  if (duration > most) {
    const k = most / duration
    for (const s of steps) s.at *= k
    duration = most
  }
  return { steps, duration: Math.max(0.3, duration) }
}

// MARK: the timeline

interface Last { at: number; read: number; person?: string; notice: boolean }

export class Timeline {
  appear: number[] = []
  typing: [number, number][] = []
  typed: Typed[] = []
  cues: TimedCue[] = []
  shakes: { time: number; person: string }[] = []
  banners: { start: number; end: number; id: string }[] = []
  likes: { time: number; post: string; count: number }[] = []
  streams: { id: string; appear: number; from: number; to: number; total: number }[] = []
  begins: number[] = []
  ids: string[] = []
  duration = 1

  /** sound = false: a silent timeline (no cues at all). */
  constructor(p: Project, typeOwn: boolean, sound = true) {
    const entries = visibleEntries(p)
    const r = projectRules(p)
    this.ids = entries.map(e => e.id)
    this.begins = entries.map(() => 0)
    this.appear = entries.map(() => -1)
    const chat = isChat(r)
    const showsTyping = has(r, 'typingTitle') || has(r, 'typingBubble')
    const profile = soundProfile(p.template)
    // A scene that's silent by default plays everything once the creator turns sound on.
    const sends = profile.defaultOn ? profile.send : true
    const receives = profile.defaultOn ? profile.receive : true
    const cue = (time: number, sound_: Cue, rnd: Rand, gain = 1) => {
      if (sound) this.cues.push({ time, sound: sound_, gain: gain * between(rnd, 0.86, 1), rate: between(rnd, 0.97, 1.03) })
    }

    let last: Last | undefined
    let pending: number[] = []
    const START = 0.6

    entries.forEach((e: Entry, i) => {
      if (e.kind === 'time') { pending.push(i); return }
      const rnd = seeded(e.id)
      const mine = e.personID === p.selfID
      const notice = isNoticeKind(e.kind) || e.kind === 'notification'
      const text = e.kind === 'text' ? e.text : ''
      const w = weight(text)
      const burst = chat && !notice && !!last && !last.notice && last.person === e.personID
      const landed = last ? last.at + 0.6 : START // the previous row has popped in and been noticed
      const free = last ? last.at + last.read : START // the viewer has read it
      const react = between(rnd, 0.12, 0.32)
      const quick = last ? last.at + clamp(last.read * between(rnd, 0.5, 0.7), 0.55, 1.8) : START
      let appear: number
      let begin: number | undefined
      let read = notice ? 0.9 : e.kind === 'text' ? readingTime(w, chat ? 4 : 2.6) : LOOK[e.kind] ?? 1.2

      if (isAssistant(r) && !mine && e.kind === 'text') {
        // Thinking dots, then the answer streams in. AI chats make no sound while they write.
        appear = Math.max(free, landed)
        const think = 0.8
        const length = [...e.text].length
        const chinese = [...e.text].filter(c => c.codePointAt(0)! > 0x2e80).length * 3 > length
        const speak = Math.min(8, length / (chinese ? 45 : 160))
        const from = appear + think
        this.streams.push({ id: e.id, appear, from, to: from + speak, total: length })
        if (receives) cue(from, 'receive', rnd, 0.8)
        this.place(i, appear, pending)
        pending = []
        this.begins[i] = Math.max(0, appear - 0.3)
        last = { at: from + speak, read: 1.0, person: e.personID, notice: false }
        return
      }

      if (!chat) {
        appear = last ? Math.max(free + react * 0.5, landed + 0.1) : START
      } else if (notice) {
        appear = last ? Math.max(free + react * 0.5, landed) : START
      } else if (mine && typeOwn && e.kind === 'text' && p.showComposer && text) {
        const chars = graphemes(text.replace(/\n/g, ' '))
        const { steps, duration } = typeOut(chars, rnd)
        // While the viewer reads the last message, my thumbs are already going.
        const start = burst ? last!.at + between(rnd, 0.3, 0.45) : last ? Math.max(landed, free - duration * 0.5) : START
        appear = Math.max(start + duration, burst ? quick : free + 0.05)
        this.typed.push({ start, steps, chars, until: appear })
        for (const s of steps) {
          if (sound) this.cues.push({ time: start + s.at, sound: 'tick', gain: between(rnd, 0.22, 0.36), rate: between(rnd, 0.94, 1.06) })
        }
        begin = start
      } else {
        const lead = showsTyping && !mine && e.kind === 'text' ? typingLead(w, burst) * between(rnd, 0.9, 1.12) : 0
        appear = burst ? Math.max(quick, last!.at + 0.4 + lead) : Math.max(free + react, landed + lead)
        if (lead > 0) {
          const from = Math.max(last ? landed : START - 0.2, appear - lead)
          if (appear - from >= 0.35) { this.typing.push([from, appear]); begin = from }
        }
      }

      this.place(i, appear, pending)
      for (const j of pending) this.begins[j] = Math.max(0, (begin ?? appear) - 0.3)
      pending = []
      this.begins[i] = Math.max(0, (begin ?? appear) - 0.3)

      switch (e.kind) {
        case 'notification':
          cue(appear, 'notify', rnd)
          this.banners.push({ start: appear, end: appear + BANNER_HOLD, id: e.id })
          read = 1.2
          break
        case 'screenshot': cue(appear, 'shutter', rnd, 0.8); break
        case 'pat': {
          cue(appear, 'pat', rnd)
          const fallback = mine ? p.people.find(x => x.id !== p.selfID)?.id : p.selfID
          const target = e.target ?? fallback
          if (target) this.shakes.push({ time: appear, person: target })
          break
        }
        case 'recall': case 'system': break // a gray line, no sound — as in the apps
        default:
          if (!chat) cue(appear, e.isReply ? 'reply' : 'comment', rnd, 0.75)
          else if (mine) { if (sends) cue(appear, 'send', rnd) }
          else if (receives) cue(appear, 'receive', rnd)
      }

      if (has(r, 'likers') && !showsMomentsProfile(p) && !e.isReply && e.likers?.length) {
        let at = appear + Math.min(read, 1.6)
        for (let count = 1; count <= e.likers.length; count++) {
          this.likes.push({ time: at, post: e.id, count })
          cue(at, 'react', rnd, 0.7)
          at += between(rnd, 0.24, 0.38)
        }
        read = at + 0.25 - appear
      }
      last = { at: appear, read, person: notice ? undefined : e.personID, notice }
    })
    const end = last ? last.at + last.read + 0.6 : START + 1
    this.place(-1, end, pending)
    for (const j of pending) this.begins[j] = Math.max(0, end - 0.3)
    const lastBanner = this.banners[this.banners.length - 1]
    this.duration = Math.max(end, lastBanner ? lastBanner.end + BANNER_SLIDE + 0.4 : 0)
  }

  /** Time rows show up together with the entry after them. */
  private place(i: number, at: number, pending: number[]) {
    for (const j of pending) this.appear[j] = at
    if (i >= 0) this.appear[i] = at
  }

  begin(id: string) {
    const i = this.ids.indexOf(id)
    return i >= 0 ? this.begins[i] : undefined
  }

  frame(t: number): Playback {
    let revealed = 0
    let key = -Infinity
    for (let i = 0; i < this.appear.length; i++) {
      if (this.appear[i] > t) break
      revealed = i + 1
      key = Math.max(key, this.appear[i])
    }
    let previous = revealed
    let progress = 1
    if (key > 0) {
      previous = this.appear.filter(x => x < key).length
      previous = Math.min(previous, revealed)
      progress = Math.min(1, (t - key) / 0.26)
    }
    const pb: Playback = {
      revealed, previous, blend: 1 - Math.pow(1 - progress, 3), typing: this.typing.some(([a, b]) => t >= a && t < b),
      shakeAngle: 0, indicator: true, bannerShown: 0, likers: {},
    }
    for (const item of this.typed) {
      if (t >= item.start && t < item.until) {
        let shown = 0
        for (const s of item.steps) {
          if (item.start + s.at <= t) shown = s.shown
          else break
        }
        pb.composer = item.chars.slice(0, shown).join('')
        break
      }
    }
    const note = [...this.banners].reverse().find(b => t >= b.start && t < b.end + BANNER_SLIDE)
    if (note) {
      const slideIn = Math.min(1, (t - note.start) / BANNER_SLIDE)
      const slideOut = Math.min(1, Math.max(0, (note.end + BANNER_SLIDE - t) / BANNER_SLIDE))
      pb.banner = note.id
      pb.bannerShown = 1 - Math.pow(1 - Math.min(slideIn, slideOut), 3)
    }
    for (const like of this.likes) {
      if (like.time <= t) pb.likers[like.post] = Math.max(pb.likers[like.post] ?? 0, like.count)
      else if (pb.likers[like.post] === undefined) pb.likers[like.post] = 0
    }
    const s = [...this.streams].reverse().find(x => t >= x.appear && t < x.to)
    if (s) {
      const pulse = t - s.appear
      if (t < s.from) pb.stream = { id: s.id, pulse }
      else {
        const progress = (t - s.from) / Math.max(s.to - s.from, 0.001)
        const step = 4
        const shown = (Math.floor((s.total * progress) / step) + 1) * step
        pb.stream = { id: s.id, chars: Math.min(s.total, Math.max(1, shown)), pulse }
      }
    }
    for (const sh of this.shakes) {
      if (t >= sh.time && t < sh.time + 0.6) {
        const dt = t - sh.time
        pb.shake = sh.person
        pb.shakeAngle = Math.sin(dt * 38) * 9 * (1 - dt / 0.6)
      }
    }
    return pb
  }
}
