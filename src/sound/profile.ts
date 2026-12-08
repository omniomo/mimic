// Which sounds a scene makes in a video, following what each app does inside an open chat.
//
// - iMessage plays its swoosh when you send and a tone when a message comes in; WhatsApp's "conversation tones" and
//   Telegram's in-chat sounds do the same: send and receive.
// - WeChat only sounds for new messages in the chat (聊天界面中新消息通知); sending is silent. Instagram and
//   Snapchat are kept the same way: incoming only.
// - Discord is silent while you're looking at the channel, AI chats write without a sound, and comment sections and
//   Moments load without one. Those scenes start with sound off; turning it on gives them the full set.
// - No app makes a sound for "someone is typing", so nothing plays then.
//
// The choice is remembered per scene in this browser. Exports follow it: sound off = an MP4 with no audio track.

import type { Template } from '../model/types'

export interface SoundProfile {
  /** Sound is on unless the creator turns it off. */
  defaultOn: boolean
  send: boolean
  receive: boolean
}

const BOTH: SoundProfile = { defaultOn: true, send: true, receive: true }
const INCOMING: SoundProfile = { defaultOn: true, send: false, receive: true }
const QUIET: SoundProfile = { defaultOn: false, send: true, receive: true }

const PROFILES: Record<Template, SoundProfile> = {
  imessageDirect: BOTH, imessageGroup: BOTH,
  whatsappDirect: BOTH, whatsappGroup: BOTH,
  telegramDirect: BOTH, telegramGroup: BOTH,
  wechatDirect: INCOMING, wechatGroup: INCOMING,
  instagramDirect: INCOMING, instagramGroup: INCOMING,
  snapchatDirect: INCOMING, snapchatGroup: INCOMING,
  discord: QUIET, chatgpt: QUIET, gemini: QUIET, deepseek: QUIET,
  wechatMoments: QUIET, instagramComments: QUIET, youtube: QUIET, tiktok: QUIET,
  bilibili: QUIET, douyin: QUIET, xiaohongshu: QUIET,
}

export const soundProfile = (t: Template): SoundProfile => PROFILES[t] ?? BOTH

const soundKey = (t: Template) => `mimic.videoSound.${t}`

/** Whether this scene's video has sound (the creator's last choice, else the scene's default). */
export function videoSoundOn(t: Template): boolean {
  try {
    const v = localStorage.getItem(soundKey(t))
    if (v === 'on') return true
    if (v === 'off') return false
  } catch { /* private mode */ }
  return soundProfile(t).defaultOn
}

export function setVideoSoundOn(t: Template, on: boolean) {
  try { localStorage.setItem(soundKey(t), on ? 'on' : 'off') } catch { /* ignore */ }
}

/** Whether my messages are typed out in the composer before they're sent. */
export function typeOutOn(): boolean {
  try { return localStorage.getItem('mimic.typeOut') !== 'off' } catch { return true }
}

export function setTypeOut(on: boolean) {
  try { localStorage.setItem('mimic.typeOut', on ? 'on' : 'off') } catch { /* ignore */ }
}
