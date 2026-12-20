import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import {
  FiArrowUp,
  FiMic,
  FiMaximize2,
  FiMinimize2,
  FiVolume2,
  FiVolumeX,
  FiX,
  FiSquare,
  FiArrowUpRight,
} from 'react-icons/fi'
import { answer, askAI } from '../../utils/portfolioAssistant'
import { useVoice } from '../../utils/speechLipSync'
import { projects, site } from '../../data/portfolio'
import './chat.css'

const Face = lazy(() => import('../Face3DViewer'))
const greetings = {
  en: 'Hi, I’m Trường’s 3D guide. What would you like to know about his work?',
  vi: 'Chào bạn! Mình là trợ lý 3D của Trường. Bạn muốn tìm hiểu điều gì về công việc của Trường?',
}
function Icon({ label, children, ...props }) {
  return (
    <button type="button" aria-label={label} title={label} {...props}>
      {children}
    </button>
  )
}

export default function PortfolioChat({ open, setOpen, onProject }) {
  const [lang, setLang] = useState('en')
  const vi = lang === 'vi'
  const [input, setInput] = useState('')
  const [messages, setMessages] = useState([])
  const [expanded, setExpanded] = useState(false)
  const [busy, setBusy] = useState(false)
  const [closing, setClosing] = useState(false)
  const [fallback, setFallback] = useState(false)
  const [happy, setHappy] = useState(false)
  const request = useRef(null)
  const list = useRef(null)
  const panel = useRef(null)
  const launcher = useRef(null)
  const smile = useRef()
  const goodbye = useRef()
  const voice = useVoice(lang, setInput)
  const latest =
    messages.findLast((m) => m.role === 'assistant')?.text || greetings[lang]
  const chips = vi
    ? ['Dự án', 'Kỹ năng', 'Kinh nghiệm', 'Liên hệ']
    : ['Projects', 'Skills', 'Experience', 'Contact']
  const actions = vi
    ? {
        about: 'Giới thiệu',
        contact: 'Liên hệ',
        skills: 'Kỹ năng',
        experience: 'Kinh nghiệm',
        cv: 'Tải CV',
      }
    : {
        about: 'About',
        contact: 'Contact',
        skills: 'Skills',
        experience: 'Experience',
        cv: 'Download CV',
      }
  useEffect(() => {
    if (open) panel.current?.focus({ preventScroll: true })
    return () => {
      request.current?.abort()
      clearTimeout(smile.current)
      clearTimeout(goodbye.current)
    }
  }, [open])
  useEffect(() => {
    const log = list.current
    if (log) log.scrollTop = messages.length ? log.scrollHeight : 0
  }, [messages, open, busy, expanded])
  function cancel() {
    voice.stop()
    request.current?.abort()
    request.current = null
    setBusy(false)
  }
  function close(action) {
    if (closing) return
    cancel()
    function finish() {
      setHappy(false)
      setFallback(false)
      setClosing(false)
      setOpen(false)
      if (typeof action === 'function') action()
      else
        requestAnimationFrame(() =>
          launcher.current?.focus({ preventScroll: true }),
        )
    }
    if (action || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return finish()
    setClosing(true)
    goodbye.current = setTimeout(finish, 240)
  }
  async function send(raw) {
    const text = raw.trim()
    if (!text || busy || closing) return
    voice.stop()
    voice.setFailed(false)
    setInput('')
    const history = [...messages, { role: 'user', text }]
    setMessages(history)
    const previous = messages.findLast((m) => m.role === 'assistant')?.ids
    const reply = answer(
      text,
      lang,
      previous?.length === 1 ? previous[0] : null,
    )
    if (reply.ai) {
      setBusy(true)
      const controller = new AbortController()
      request.current = controller
      const timeout = setTimeout(() => controller.abort(), 10500)
      const result = await askAI(history, lang, controller.signal).catch(
        () => null,
      )
      clearTimeout(timeout)
      if (request.current !== controller) return
      request.current = null
      setBusy(false)
      if (result) reply.text = result
    }
    setMessages([...history, { ...reply, role: 'assistant' }].slice(-40))
    setHappy(true)
    clearTimeout(smile.current)
    smile.current = setTimeout(() => setHappy(false), 1200)
    if (voice.enabled) voice.speak(reply.text)
  }
  if (!open)
    return (
      <button
        className="guide-launch"
        ref={launcher}
        onClick={() => setOpen(true)}
        aria-expanded="false"
      >
        <img src="/portrait/poster.webp" alt="" />
        <span>
          {vi ? 'Trò chuyện 3D' : 'Ask Trường'} <FiArrowUpRight />
        </span>
      </button>
    )
  const mood = closing
    ? 'bye'
    : voice.speaking
      ? 'speaking'
      : busy
        ? 'thinking'
        : input || voice.listening
          ? 'typing'
          : happy
            ? 'happy'
            : 'idle'
  const status = voice.failed
    ? vi
      ? 'Không thể dùng giọng nói'
      : 'Voice unavailable'
    : voice.listening
      ? vi
        ? 'Đang nghe…'
        : 'Listening…'
      : voice.speaking
        ? vi
          ? 'Chạm để dừng'
          : 'Tap to stop'
        : busy
          ? vi
            ? 'Đang suy nghĩ…'
            : 'Thinking…'
          : fallback
            ? vi
              ? 'Chân dung'
              : 'Portrait'
            : vi
              ? 'Kéo để xoay'
              : 'Drag to rotate'
  return (
    <section
      ref={panel}
      tabIndex={-1}
      lang={lang}
      className={'guide ' + (expanded ? 'guide-wide' : '')}
      aria-label={vi ? 'Trợ lý 3D' : '3D portfolio guide'}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !closing) close()
      }}
    >
      <header>
        <strong>
          Trường <small>3D</small>
        </strong>
        <button
          onClick={() => {
            cancel()
            voice.setChoice('')
            voice.setFailed(false)
            setLang(vi ? 'en' : 'vi')
          }}
          aria-label={vi ? 'English' : 'Tiếng Việt'}
        >
          {vi ? 'EN' : 'VI'}
        </button>
        {voice.canSpeak && (
          <Icon
            label={
              voice.enabled
                ? vi
                  ? 'Tắt tiếng'
                  : 'Mute'
                : vi
                  ? 'Bật tiếng'
                  : 'Enable voice'
            }
            aria-pressed={voice.enabled}
            onClick={() => {
              voice.setEnabled(!voice.enabled)
              if (voice.enabled) voice.stop()
              else voice.speak(latest)
            }}
          >
            {voice.enabled ? <FiVolume2 /> : <FiVolumeX />}
          </Icon>
        )}
        <Icon
          label={
            expanded ? (vi ? 'Thu nhỏ' : 'Collapse') : vi ? 'Mở rộng' : 'Expand'
          }
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <FiMinimize2 /> : <FiMaximize2 />}
        </Icon>
        <Icon label={vi ? 'Đóng' : 'Close'} onClick={() => close()}>
          <FiX />
        </Icon>
      </header>
      <div className="guide-stage">
        <Suspense fallback={<img src="/portrait/poster.webp" alt="Trường" />}>
          <Face
            mouth={voice.mouth}
            mood={mood}
            onTap={voice.stop}
            onFallback={setFallback}
          />
        </Suspense>
        <div className="guide-state" role="status">
          {voice.speaking ? (
            <button onClick={voice.stop}>
              <FiSquare />
              {status}
            </button>
          ) : (
            status
          )}
        </div>
        {voice.enabled && voice.voices.length > 0 && (
          <select
            aria-label={vi ? 'Giọng đọc' : 'Voice'}
            value={voice.choice}
            onChange={(e) => {
              voice.setChoice(e.target.value)
              voice.speak(greetings[lang], e.target.value)
            }}
          >
            <option value="">{vi ? 'Tự động' : 'Auto voice'}</option>
            {voice.voices.map((v) => (
              <option key={v.voiceURI} value={v.name}>
                {v.name}
              </option>
            ))}
          </select>
        )}
      </div>
      <div className="guide-body">
        <div className="guide-log" ref={list} role="log">
          {[{ role: 'assistant', text: greetings[lang] }, ...messages].map(
            (m, i) => (
              <div className={'guide-line ' + m.role} key={i}>
                <p>
                  {m.text}{' '}
                  {m.role === 'assistant' && voice.canSpeak && (
                    <Icon
                      label={vi ? 'Đọc tin nhắn' : 'Read aloud'}
                      onClick={() => voice.speak(m.text)}
                    >
                      <FiVolume2 />
                    </Icon>
                  )}
                </p>
                {m.action === 'cv' ? (
                  <a href={site.resumeUrl} download>
                    {actions.cv} ↓
                  </a>
                ) : (
                  m.action && (
                    <a href={'#' + m.action} onClick={() => close('navigate')}>
                      {actions[m.action]} ↗
                    </a>
                  )
                )}
                {m.ids && (
                  <div className="guide-cards">
                    {m.ids.map((id) => {
                      const p = projects.find((item) => item.id === id)
                      const url = p.youtubeUrl || p.liveUrl || p.googlePlayUrl
                      return (
                        <article key={id}>
                          <button onClick={() => close(() => onProject(p))}>
                            {p.images && (
                              <img
                                src={'/previews/' + id + '.webp'}
                                alt=""
                                loading="lazy"
                              />
                            )}
                            <span>
                              <b>{p.title} ↗</b>
                              <small>{p.tags.join(' · ')}</small>
                            </span>
                          </button>
                          {url && (
                            <a href={url} target="_blank" rel="noreferrer">
                              {p.youtubeUrl
                                ? vi
                                  ? 'Xem demo'
                                  : 'Watch demo'
                                : p.liveUrl
                                  ? 'Website'
                                  : 'Google Play'}{' '}
                              ↗
                            </a>
                          )}
                        </article>
                      )
                    })}
                  </div>
                )}
              </div>
            ),
          )}
          {!messages.length && (
            <div className="guide-starters">
              {(vi
                ? [
                    'Trường đã làm ứng dụng y tế nào?',
                    'Olivia sử dụng công nghệ gì?',
                    'Tải CV của Trường',
                  ]
                : [
                    'Which healthcare apps has he built?',
                    'What tech does Olivia use?',
                    'Download Trường’s CV',
                  ]
              ).map((q) => (
                <button key={q} onClick={() => send(q)}>
                  {q} <FiArrowUpRight />
                </button>
              ))}
              <small>
                {vi
                  ? 'Câu hỏi phức tạp có thể được gửi đến OpenAI cùng các tin nhắn gần đây.'
                  : 'Complex questions may send recent messages to OpenAI.'}
              </small>
            </div>
          )}
        </div>
        <nav aria-label={vi ? 'Gợi ý' : 'Suggestions'}>
          {chips.map((q) => (
            <button key={q} disabled={busy} onClick={() => send(q)}>
              {q}
            </button>
          ))}
        </nav>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            send(input)
          }}
        >
          <input
            maxLength={600}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            aria-label={vi ? 'Tin nhắn' : 'Chat message'}
            placeholder={vi ? 'Hỏi về Trường…' : 'Ask about Trường…'}
          />
          {voice.canListen && (
            <Icon
              label={
                voice.listening
                  ? vi
                    ? 'Dừng nghe'
                    : 'Stop listening'
                  : vi
                    ? 'Nhập bằng giọng nói'
                    : 'Voice input'
              }
              onClick={voice.listen}
              aria-pressed={voice.listening}
            >
              {voice.listening ? <FiSquare /> : <FiMic />}
            </Icon>
          )}
          <button
            disabled={!input.trim() || busy}
            aria-label={vi ? 'Gửi' : 'Send'}
          >
            <FiArrowUp />
          </button>
        </form>
      </div>
    </section>
  )
}
