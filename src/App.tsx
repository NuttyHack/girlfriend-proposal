import { useEffect, useRef, useState } from 'react'
import { ArrowDown, Heart, Volume2, VolumeX } from 'lucide-react'

const escapeLines = ['Oops, too slow ♥', 'Are you sure? 🥺', 'Nice try!', 'You know you want to say yes ♥', 'That button has other plans']
const petals = Array.from({ length: 18 }, (_, i) => ({ left: `${(i * 37 + 7) % 100}%`, delay: `${(i % 9) * -1.8}s`, duration: `${11 + (i % 7)}s`, size: `${9 + (i % 5) * 2}px` }))

function App() {
  const [opened, setOpened] = useState(false)
  const [accepted, setAccepted] = useState(false)
  const [escapeCount, setEscapeCount] = useState(0)
  const [noPosition, setNoPosition] = useState({ x: 0, y: 0 })
  const [music, setMusic] = useState(false)
  const noArea = useRef<HTMLDivElement>(null)
  const audio = useRef<AudioContext | null>(null)

  useEffect(() => () => { void audio.current?.close() }, [])

  const moveNo = () => {
    const area = noArea.current
    if (!area) return
    const box = area.getBoundingClientRect()
    const button = area.querySelector<HTMLButtonElement>('.no-button')
    if (!button) return
    const maxX = Math.max(0, box.width - button.offsetWidth - 8)
    const maxY = Math.max(0, box.height - button.offsetHeight - 8)
    setNoPosition({ x: Math.random() * maxX, y: Math.random() * maxY })
    setEscapeCount((n) => n + 1)
  }

  const toggleMusic = async () => {
    if (music) {
      await audio.current?.close()
      audio.current = null
      setMusic(false)
      return
    }
    const AudioCtx = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    const ctx = new AudioCtx()
    audio.current = ctx
    const master = ctx.createGain()
    master.gain.value = 0.035
    master.connect(ctx.destination)
    // A gentle original three-note chime; starts only after the visitor taps the control.
    ;[261.63, 329.63, 392].forEach((frequency, i) => {
      const oscillator = ctx.createOscillator()
      const gain = ctx.createGain()
      oscillator.type = 'sine'
      oscillator.frequency.value = frequency
      oscillator.connect(gain)
      gain.connect(master)
      gain.gain.setValueAtTime(0, ctx.currentTime + i * 0.8)
      gain.gain.linearRampToValueAtTime(0.5, ctx.currentTime + i * 0.8 + 0.15)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.8 + 1.8)
      oscillator.start(ctx.currentTime + i * 0.8)
      oscillator.stop(ctx.currentTime + i * 0.8 + 1.9)
    })
    setMusic(true)
  }

  const confetti = Array.from({ length: 42 }, (_, i) => <span key={i} className="confetti-heart" style={{ left: `${(i * 47 + 3) % 100}%`, animationDelay: `${(i % 14) * 0.09}s`, fontSize: `${12 + (i % 4) * 6}px`, '--drift': `${((i * 13) % 120) - 60}px` } as React.CSSProperties}>♥</span>)

  return <main className={accepted ? 'app celebration' : 'app'}>
    <div className="photo-wash" aria-hidden="true" />
    <div className="grain" aria-hidden="true" />
    <div className="petals" aria-hidden="true">{petals.map((p, i) => <i key={i} style={{ left: p.left, animationDelay: p.delay, animationDuration: p.duration, width: p.size, height: `calc(${p.size} * 1.45)` }} />)}</div>
    <button className="sound-toggle" onClick={toggleMusic} aria-label={music ? 'Turn off chime' : 'Play a gentle chime'}>{music ? <Volume2 size={18} /> : <VolumeX size={18} />}<span>{music ? 'Sound on' : 'Sound off'}</span></button>

    {!opened ? <section className="intro" aria-label="Open your letter">
      <div className="intro-flower">✿</div>
      <p className="eyebrow">A little something, just for you</p>
      <h1>You have a<br /><em>little surprise.</em></h1>
      <p className="intro-copy">A tiny note from someone who thinks the world of you.</p>
      <button className="open-button" onClick={() => setOpened(true)}><span>Open your letter</span><Heart size={16} fill="currentColor" /></button>
      <div className="intro-seal">with love <span>♥</span></div>
    </section> : !accepted ? <section className="proposal" aria-label="The question">
      <div className="portrait-frame"><img src="https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2?auto=format&fit=crop&w=1200&q=85" alt="A couple sharing a quiet, romantic moment" /><span className="photo-caption">a little moment, just us</span><span className="frame-heart">♥</span></div>
      <div className="letter-card">
        <p className="eyebrow">I have been meaning to ask you</p>
        <p className="script-greeting">Hey, beautiful...</p>
        <h1>Will you be<br /><em>my girlfriend?</em></h1>
        <div className="ornament"><span />♥<span /></div>
        <p className="question-copy">There is something about you that makes ordinary days feel a little more lovely.</p>
        <div className="button-zone" ref={noArea}>
          <button className="yes-button" onClick={() => setAccepted(true)}>Yes, I will <Heart size={17} fill="currentColor" /></button>
          <button className="no-button" style={escapeCount ? { left: noPosition.x, top: noPosition.y } : undefined} onPointerEnter={moveNo} onTouchStart={(e) => { e.preventDefault(); moveNo() }} onFocus={moveNo} onClick={moveNo} aria-label="No, try to catch this button">No 🙈</button>
        </div>
        <p className="escape-hint" aria-live="polite">{escapeCount === 0 ? 'Psst… the little button is a bit shy' : escapeLines[(escapeCount - 1) % escapeLines.length]}</p>
        <div className="letter-footer"><span>made with a little courage</span><Heart size={13} fill="currentColor" /></div>
      </div>
    </section> : <section className="celebration-content" aria-live="polite">
      <div className="confetti" aria-hidden="true">{confetti}</div>
      <div className="celebration-card">
        <div className="big-heart"><Heart size={54} fill="currentColor" strokeWidth={1.2} /></div>
        <p className="eyebrow">well, this is a lovely beginning</p>
        <h1>She said <em>yes!</em></h1>
        <p className="script-greeting">Thank you, beautiful.</p>
        <div className="ornament"><span />♥<span /></div>
        <p className="love-note">You have just made me the happiest person. I promise to meet this with love, kindness, patience and respect. I cannot wait to make memories, make you smile, support your dreams and remind you how special you are.</p>
        <p className="final-line">Here’s to us. <span>♥</span></p>
        <div className="date-invite"><p className="eyebrow">our next little adventure</p><h2>So… when are we going<br />on our first date?</h2><p>Somewhere lovely, with your favourite things.</p></div>
        <p className="signature">with love, always <span>✿</span></p>
      </div>
      <button className="restart" onClick={() => { setAccepted(false); setOpened(false); setEscapeCount(0); setNoPosition({ x: 0, y: 0 }) }}><ArrowDown size={14} /> read the letter again</button>
    </section>}
    <footer className="page-footer">a little question · a big beginning</footer>
  </main>
}

export default App
