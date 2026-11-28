import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiMessageCircle,
  FiSend,
  FiVolume2,
  FiVolumeX,
  FiX,
} from 'react-icons/fi'
import {
  getPortfolioReply,
  suggestedQuestions,
} from '../../utils/portfolioAssistant'
import {
  createSpeechController,
  DEFAULT_GREETING,
  getEnglishVoices,
  pickPreferredVoice,
} from '../../utils/speechLipSync'
import Face3DViewer from '../Face3DViewer'

const WELCOME = `${DEFAULT_GREETING} I'm Truong's 3D assistant — ask me about skills, apps, experience, or contact info.`

function createMessage(role, text) {
  return { id: crypto.randomUUID(), role, text }
}

export default function PortfolioChat() {
  const [open, setOpen] = useState(true)
  const [input, setInput] = useState('')
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voices, setVoices] = useState([])
  const [selectedVoice, setSelectedVoice] = useState('')
  const [messages, setMessages] = useState(() => [
    createMessage('assistant', WELCOME),
  ])

  const listRef = useRef(null)
  const mouthLevelRef = useRef(0)
  const isSpeakingRef = useRef(false)
  const speechRef = useRef(null)
  const hasGreetedRef = useRef(false)

  useEffect(() => {
    const syncVoices = () => {
      const list = getEnglishVoices()
      setVoices(list)
      if (list.length > 0) {
        const best = pickPreferredVoice(list)
        if (best) {
          setSelectedVoice((prev) => prev || best.name)
        }
      }
    }

    speechRef.current = createSpeechController({
      onLevel: (level) => {
        mouthLevelRef.current = level
      },
      onSpeakingChange: (speaking) => {
        isSpeakingRef.current = speaking
        setIsSpeaking(speaking)
        if (speaking) {
          hasGreetedRef.current = true
        }
      },
      onVoiceSelected: (name) => {
        setSelectedVoice(name)
      },
    })

    syncVoices()
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.addEventListener('voiceschanged', syncVoices)
    }

    // Attempt to speak full welcome sentence immediately on auto-open
    const greetTimer = window.setTimeout(() => {
      if (!hasGreetedRef.current) {
        speechRef.current?.speak(WELCOME)
      }
    }, 350)

    // Fallback for browsers that block speechSynthesis until first user gesture
    const unlockAndGreet = () => {
      if (hasGreetedRef.current) return
      speechRef.current?.speak(WELCOME)
    }
    window.addEventListener('pointerdown', unlockAndGreet, { once: true, passive: true })
    window.addEventListener('keydown', unlockAndGreet, { once: true, passive: true })

    return () => {
      window.clearTimeout(greetTimer)
      window.removeEventListener('pointerdown', unlockAndGreet)
      window.removeEventListener('keydown', unlockAndGreet)
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.removeEventListener('voiceschanged', syncVoices)
      }
      speechRef.current?.stop()
    }
  }, [])

  useEffect(() => {
    if (!listRef.current) return
    listRef.current.scrollTop = listRef.current.scrollHeight
  }, [messages, open])

  const speakText = (text) => {
    if (!voiceEnabled) return
    speechRef.current?.speak(text)
  }

  const handleToggleOpen = () => {
    const nextOpen = !open
    setOpen(nextOpen)

    if (!nextOpen) {
      speechRef.current?.stop()
      return
    }

    if (voiceEnabled && !hasGreetedRef.current) {
      speechRef.current?.speak(WELCOME)
    }
  }

  const handleToggleVoice = () => {
    const next = !voiceEnabled
    setVoiceEnabled(next)
    if (!next) {
      speechRef.current?.stop()
    }
  }

  const handleVoiceChange = (event) => {
    const nextName = event.target.value
    setSelectedVoice(nextName)
    speechRef.current?.setVoiceName(nextName)
    if (voiceEnabled) {
      speechRef.current?.speak(DEFAULT_GREETING)
    }
  }

  const sendMessage = (text) => {
    const trimmed = text.trim()
    if (!trimmed) return

    setMessages((prev) => [...prev, createMessage('user', trimmed)])
    setInput('')

    window.setTimeout(() => {
      const reply = getPortfolioReply(trimmed)
      setMessages((prev) => [...prev, createMessage('assistant', reply)])
      if (voiceEnabled) {
        speechRef.current?.speak(reply)
      }
    }, 380)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    sendMessage(input)
  }

  return (
    <div className={`portfolio-chat ${open ? 'portfolio-chat--open' : ''}`}>
      <AnimatePresence>
        {open && (
          <motion.section
            className="portfolio-chat__panel"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            aria-label="Portfolio assistant chat"
          >
            <header className="portfolio-chat__header">
              <div>
                <p className="portfolio-chat__title">Portfolio guide</p>
                <p className="portfolio-chat__subtitle">
                  {isSpeaking
                    ? 'Speaking with 3D lip-sync…'
                    : 'Ask about skills, projects & experience'}
                </p>
              </div>
              <div className="portfolio-chat__header-actions">
                <button
                  type="button"
                  className="portfolio-chat__icon-btn"
                  onClick={handleToggleVoice}
                  aria-label={voiceEnabled ? 'Mute voice' : 'Unmute voice'}
                  title={voiceEnabled ? 'Mute voice' : 'Unmute voice'}
                >
                  {voiceEnabled ? <FiVolume2 /> : <FiVolumeX />}
                </button>
                <button
                  type="button"
                  className="portfolio-chat__icon-btn"
                  onClick={handleToggleOpen}
                  aria-label="Close chat"
                >
                  <FiX />
                </button>
              </div>
            </header>

            <div
              className={`portfolio-chat__avatar-stage ${isSpeaking ? 'portfolio-chat__avatar-stage--speaking' : ''}`}
            >
              <Face3DViewer
                compact
                className="face-viewer--chat"
                externalMouthRef={mouthLevelRef}
                externalSpeakingRef={isSpeakingRef}
              />
              {voices.length > 0 && (
                <select
                  className="portfolio-chat__voice-select"
                  value={selectedVoice}
                  onChange={handleVoiceChange}
                  aria-label="Select assistant voice"
                  title="Switch voice"
                >
                  {voices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name}
                    </option>
                  ))}
                </select>
              )}
              {isSpeaking && (
                <button
                  type="button"
                  className="portfolio-chat__stop-speak"
                  onClick={() => speechRef.current?.stop()}
                >
                  Stop
                </button>
              )}
            </div>

            <div className="portfolio-chat__messages" ref={listRef}>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`portfolio-chat__bubble portfolio-chat__bubble--${msg.role}`}
                >
                  <span>{msg.text}</span>
                  {msg.role === 'assistant' && (
                    <button
                      type="button"
                      className="portfolio-chat__replay-btn"
                      onClick={() => speakText(msg.text)}
                      aria-label="Speak message"
                      title="Speak message"
                    >
                      <FiVolume2 />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="portfolio-chat__suggestions">
              {suggestedQuestions.map((question) => (
                <button
                  key={question}
                  type="button"
                  className="portfolio-chat__chip"
                  onClick={() => sendMessage(question)}
                >
                  {question}
                </button>
              ))}
            </div>

            <form className="portfolio-chat__form" onSubmit={handleSubmit}>
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask about my work, projects…"
                aria-label="Chat message"
                autoComplete="off"
              />
              <button
                type="submit"
                className="portfolio-chat__icon-btn portfolio-chat__icon-btn--send"
                aria-label="Send message"
                disabled={!input.trim()}
              >
                <FiSend />
              </button>
            </form>
          </motion.section>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        className="portfolio-chat__launcher"
        onClick={handleToggleOpen}
        aria-label={open ? 'Minimize portfolio chat' : 'Open portfolio chat'}
        aria-expanded={open}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.97 }}
      >
        {open ? <FiX /> : <FiMessageCircle />}
        <span>{open ? 'Close' : 'Ask me'}</span>
      </motion.button>
    </div>
  )
}
