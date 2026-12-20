/**
 * Free browser-native voice + lip-sync controller using Web Speech API.
 * Waits for async voice list loading, selects a deep male voice,
 * and supports explicit voice selection.
 */

import { useCallback, useEffect, useRef, useState } from 'react'

const MALE_VOICE_PRIORITY = [
  'Google UK English Male',
  'Rishi',
  'Aman',
  'Microsoft Prabhat',
  'Daniel',
  'Eddy (English (US))',
  'Eddy',
  'Reed (English (US))',
  'Reed',
  'Rocko (English (US))',
  'Rocko',
  'Alex',
  'Aaron',
  'Ralph',
  'Albert',
  'Fred',
  'Microsoft Guy',
  'Microsoft Ryan',
  'Microsoft Christopher',
  'Male',
]

const EXCLUDED_VOICE_HINTS = [
  'Google US English',
  'Google UK English Female',
  'Samantha',
  'Victoria',
  'Karen',
  'Moira',
  'Tessa',
  'Veena',
  'Zira',
  'Aria',
  'Jenny',
  'Sonia',
  'Libby',
  'Flo',
  'Grandma',
  'Kathy',
  'Shelley',
  'Sandy',
  'Tara',
  'Linh',
  'Female',
  'Bells',
  'Bubbles',
  'Boing',
  'Bahh',
  'Cellos',
  'Organ',
  'Wobble',
  'Bad News',
  'Good News',
  'Jester',
  'Superstar',
  'Whisper',
  'Zarvox',
  'Trinoids',
]

export function pickPreferredVoice(voices, preferredVoiceName = '') {
  if (!voices?.length) return null
  const englishVoices = voices.filter((v) =>
    v.lang?.toLowerCase().startsWith('en'),
  )
  const pool = englishVoices.length ? englishVoices : voices

  if (preferredVoiceName) {
    const explicit = pool.find((v) => v.name === preferredVoiceName)
    if (explicit) return explicit
  }

  for (const name of MALE_VOICE_PRIORITY) {
    const match = pool.find((v) =>
      v.name.toLowerCase().includes(name.toLowerCase()),
    )
    if (match) return match
  }

  const nonFemale = pool.find(
    (v) =>
      !EXCLUDED_VOICE_HINTS.some((f) =>
        v.name.toLowerCase().includes(f.toLowerCase()),
      ),
  )
  return nonFemale || pool[0]
}

const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
const synth = window.speechSynthesis

export function useVoice(lang, onTranscript) {
  const [voices, setVoices] = useState([])
  const [choice, setChoice] = useState('')
  const [enabled, setEnabled] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [listening, setListening] = useState(false)
  const [failed, setFailed] = useState(false)
  const mouth = useRef(0)
  const current = useRef(null)
  const mic = useRef(null)
  const timer = useRef(0)
  const locale = lang === 'vi' ? 'vi-VN' : 'en-US'
  useEffect(() => {
    if (!synth) return
    const update = () =>
      setVoices(
        synth.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)),
      )
    update()
    synth.addEventListener('voiceschanged', update)
    return () => synth.removeEventListener('voiceschanged', update)
  }, [lang])

  const stop = useCallback(() => {
    if (current.current) {
      current.current = null
      synth.cancel()
    }
    clearInterval(timer.current)
    mouth.current = 0
    setSpeaking(false)
    const recognizer = mic.current
    mic.current = null
    recognizer?.abort()
    setListening(false)
  }, [])
  useEffect(() => stop, [stop, lang])

  function speak(text, name = choice) {
    if (!synth) return
    stop()
    setFailed(false)
    const line = new SpeechSynthesisUtterance(text)
    current.current = line
    const voice = pickPreferredVoice(voices, name)
    if (voice) line.voice = voice
    line.lang = voice?.lang || locale
    line.rate = 0.98
    let beat = 0,
      amplitude = 0.75
    line.onstart = () => {
      if (current.current !== line) return
      setSpeaking(true)
      beat = performance.now()
      timer.current = setInterval(() => {
        const t = (performance.now() - beat) / 1000
        mouth.current =
          amplitude * (0.5 + 0.32 * Math.cos(t * 27) + 0.17 * Math.sin(t * 14))
      }, 40)
    }
    line.onboundary = (e) => {
      beat = performance.now()
      const word = text.slice(e.charIndex).split(/\s/)[0]
      amplitude = /[aăâáoơô]/i.test(word)
        ? 1
        : /[eiuy]/i.test(word)
          ? 0.65
          : 0.45
    }
    line.onend = line.onerror = (e) => {
      if (current.current !== line) return
      current.current = null
      stop()
      if (e.error) setFailed(true)
    }
    synth.speak(line)
  }
  function listen() {
    stop()
    if (listening) return
    setFailed(false)
    try {
      const r = new Recognition()
      mic.current = r
      r.lang = locale
      r.onresult = (e) => {
        if (mic.current === r)
          onTranscript(e.results[0][0].transcript.slice(0, 600))
      }
      r.onerror = () => {
        if (mic.current === r) setFailed(true)
      }
      r.onend = () => {
        if (mic.current === r) {
          mic.current = null
          setListening(false)
        }
      }
      r.start()
      setListening(true)
    } catch {
      stop()
      setFailed(true)
    }
  }
  return {
    enabled,
    setEnabled,
    voices,
    choice,
    setChoice,
    speaking,
    listening,
    failed,
    setFailed,
    mouth,
    stop,
    speak,
    listen,
    canListen: !!Recognition,
    canSpeak: !!synth,
  }
}
