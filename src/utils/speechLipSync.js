/**
 * Free browser-native voice + lip-sync controller using Web Speech API.
 * Waits for async voice list loading, selects a deep male voice,
 * and supports explicit voice selection.
 */

export const DEFAULT_GREETING = 'Hello, how are you?'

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

export function getEnglishVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return []
  }
  const all = window.speechSynthesis.getVoices()
  const en = all.filter((v) => v.lang?.toLowerCase().startsWith('en'))
  return en.length ? en : all
}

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

function getVoicesReady() {
  return new Promise((resolve) => {
    const synth = window.speechSynthesis
    const existing = synth.getVoices()
    if (existing.length > 0) {
      resolve(existing)
      return
    }

    let settled = false
    const finish = () => {
      if (settled) return
      settled = true
      synth.removeEventListener('voiceschanged', onVoicesChanged)
      resolve(synth.getVoices())
    }

    const onVoicesChanged = () => finish()
    synth.addEventListener('voiceschanged', onVoicesChanged)
    window.setTimeout(finish, 800)
  })
}

export function createSpeechController({
  onLevel,
  onSpeakingChange,
  onVoiceSelected,
  onError,
}) {
  let active = false
  let pulseBoost = 0
  let rafId = 0
  let startTime = 0
  let speakSeq = 0
  let selectedVoiceName = ''

  const setVoiceName = (name) => {
    selectedVoiceName = name || ''
  }

  const tick = () => {
    if (!active) return
    const t = (performance.now() - startTime) * 0.001

    const cadence =
      0.32 +
      0.24 * Math.sin(t * 14.5) +
      0.16 * Math.sin(t * 23.0 + 1.1) +
      0.1 * Math.cos(t * 9.2)
    pulseBoost *= 0.86

    const level = Math.max(0.05, Math.min(1, cadence * 0.65 + pulseBoost * 0.6))
    onLevel?.(level)
    rafId = requestAnimationFrame(tick)
  }

  const stop = () => {
    speakSeq += 1
    active = false
    cancelAnimationFrame(rafId)
    pulseBoost = 0
    onLevel?.(0)
    onSpeakingChange?.(false)
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
  }

  const speakWithVoices = (text, voices) => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    utterance.rate = 0.92
    utterance.pitch = 0.72

    const voice = pickPreferredVoice(voices, selectedVoiceName)
    if (voice) {
      utterance.voice = voice
      utterance.lang = voice.lang || 'en-US'
      onVoiceSelected?.(voice.name)
    } else {
      // Deeper pitch fallback if browser has not exposed voice list yet
      utterance.pitch = 0.62
    }

    utterance.onstart = () => {
      active = true
      startTime = performance.now()
      pulseBoost = 0.85
      onSpeakingChange?.(true)
      cancelAnimationFrame(rafId)
      rafId = requestAnimationFrame(tick)
    }

    utterance.onboundary = () => {
      pulseBoost = 0.95
    }

    utterance.onend = () => {
      active = false
      cancelAnimationFrame(rafId)
      pulseBoost = 0
      onLevel?.(0)
      onSpeakingChange?.(false)
    }

    utterance.onerror = () => {
      active = false
      cancelAnimationFrame(rafId)
      pulseBoost = 0
      onLevel?.(0)
      onSpeakingChange?.(false)
    }

    window.speechSynthesis.speak(utterance)
  }

  const speak = (text = DEFAULT_GREETING) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onError?.('Speech synthesis is not supported in this browser.')
      return false
    }

    const seq = ++speakSeq
    window.speechSynthesis.cancel()

    const immediateVoices = window.speechSynthesis.getVoices()
    if (immediateVoices.length > 0) {
      speakWithVoices(text, immediateVoices)
      return true
    }

    getVoicesReady().then((voices) => {
      if (seq !== speakSeq) return
      speakWithVoices(text, voices)
    })
    return true
  }

  return { speak, stop, setVoiceName }
}
