import { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { createClient } from '@supabase/supabase-js'
import { MapPin, CalendarDays, Clock3, Heart, Flower2, ArrowDown, CheckCircle2, Send, ExternalLink } from 'lucide-react'

const MAP_URL = 'https://maps.app.goo.gl/f3bYqti3askHEBUY6?g_st=ic'
const VENUE = 'Bommarillu Brindavan, Block B, Room No. 202, Road No. 7, RR Homes Main Road, Ameenpur, Miyapur, Hyderabad, Telangana 502033'
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null

function calendarUrl() {
  // 05:00 IST = 23:30 UTC on the previous day. A one-hour calendar duration is used.
  const start = '20261224T233000Z'
  const end = '20261225T003000Z'
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: 'Gruhapravesham – Nandana Vanam',
    dates: `${start}/${end}`,
    details: `We cordially invite you and your family to celebrate our Gruhapravesham.\\nGoogle Maps: ${MAP_URL}`,
    location: VENUE,
    ctz: 'Asia/Kolkata',
  })
  return `https://calendar.google.com/calendar/render?${params.toString()}`
}

function getCountdown() {
  // Explicit IST target instant: 25 Dec 2026, 00:00:00 at UTC+05:30.
  const target = Date.UTC(2026, 11, 24, 18, 30, 0)
  const diff = target - Date.now()
  if (diff <= 0) return { arrived: true, days: 0, hours: 0, minutes: 0, seconds: 0 }
  return {
    arrived: false,
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff % 86400000) / 3600000),
    minutes: Math.floor((diff % 3600000) / 60000),
    seconds: Math.floor((diff % 60000) / 1000),
  }
}

const events = [
  { n: '01', title: 'Gruhapravesham', time: '5:00 AM', desc: 'Auspicious early morning housewarming ceremony.', art: '🏡', detail: '🌿  🪷  🪔  🌼' },
  { n: '02', title: 'Sri Satyanarayana Swamy Pooja', time: '7:00 AM', desc: 'Sri Satyanarayana Swamy Pooja and divine blessings.', art: '🙏', detail: '🪔  🥥  🌺  🍌' },
  { n: '03', title: 'Lunch', time: '12:00 PM', desc: 'Traditional festive lunch with family and friends.', art: '🍃', detail: '🍚  🥘  🍌  🌸' },
]

function DoorIntro({ onEnter }: { onEnter: () => void }) {
  const [opened, setOpened] = useState(false)
  const enter = () => {
    if (opened) return
    setOpened(true)
    window.setTimeout(onEnter, 1550)
  }
  return <AnimatePresence>
    <motion.div className="door-screen" exit={{ opacity: 0 }} transition={{ duration: .7 }}>
      <div className="door-frame">
        <div className="toran">🌿 🌼 🌿 🌼 🌿 🌼 🌿 🌼 🌿</div>
        <div className="door-arch">
          <div className="arch-top">॥ शुभं भवतु ॥</div>
          <div className="doors" onClick={enter} role="button" tabIndex={0} onKeyDown={e => e.key === 'Enter' && enter()}>
            <motion.div className="door left-door" animate={{ rotateY: opened ? -105 : 0 }} transition={{ duration: 1.45, ease: [0.7, 0, .2, 1] }}>
              <div className="carving">✥<br/>❋<br/>✥<br/>❋<br/>✥</div><span className="handle">●</span>
            </motion.div>
            <motion.div className="door right-door" animate={{ rotateY: opened ? 105 : 0 }} transition={{ duration: 1.45, ease: [0.7, 0, .2, 1] }}>
              <div className="carving">✥<br/>❋<br/>✥<br/>❋<br/>✥</div><span className="handle">●</span>
            </motion.div>
            <div className="door-glow">🪔</div>
          </div>
          <p className="tap-copy">{opened ? 'WELCOME' : 'TAP THE DOOR TO ENTER'}</p>
          <p className="door-sub">NANDANA VANAM · GRUHAPRAVESHAM</p>
        </div>
      </div>
    </motion.div>
  </AnimatePresence>
}

function SectionTitle({ eyebrow, title }: { eyebrow: string; title: string }) {
  return <div className="section-title"><span>{eyebrow}</span><h2>{title}</h2><div className="ornament">✦ ───── ❀ ───── ✦</div></div>
}

export default function App() {
  const [entered, setEntered] = useState(false)
  const [countdown, setCountdown] = useState(getCountdown)
  const [name, setName] = useState('')
  const [mobile, setMobile] = useState('')
  const [guests, setGuests] = useState('1')
  const [message, setMessage] = useState('')
  const [status, setStatus] = useState<'attending' | 'unable'>('attending')
  const [submitting, setSubmitting] = useState(false)
  const [confirmation, setConfirmation] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    const timer = window.setInterval(() => setCountdown(getCountdown()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const dateLabel = useMemo(() => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date('2026-12-25T00:00:00+05:30')), [])

  async function submitRsvp(e: React.FormEvent) {
    e.preventDefault()
    setError(''); setConfirmation('')
    if (name.trim().length < 2) return setError('Please enter your name (at least 2 characters).')
    if (!/^[+0-9\s()-]{7,20}$/.test(mobile.trim())) return setError('Please enter a valid mobile number.')
    const count = Number(guests)
    if (!Number.isInteger(count) || count < 1 || count > 30) return setError('Number of guests must be between 1 and 30.')
    if (!supabase) return setError('RSVP storage is not connected yet. Add your Supabase URL and anon key to the hosting environment variables.')
    setSubmitting(true)
    const { error: dbError } = await supabase.from('rsvps').insert({
      guest_name: name.trim(), mobile_number: mobile.trim(), guest_count: count,
      attendance: status, message: message.trim() || null,
    })
    setSubmitting(false)
    if (dbError) return setError('We could not save your RSVP. Please try again or contact the hosts.')
    setConfirmation(status === 'attending' ? 'Thank you! Your presence is warmly awaited.' : 'Thank you for letting us know. You will be missed.')
    setName(''); setMobile(''); setGuests('1'); setMessage('')
  }

  return <>
    {!entered && <DoorIntro onEnter={() => { setEntered(true); window.scrollTo(0, 0) }} />}
    <main className="site">
      <div className="top-ribbon">✧ WITH THE BLESSINGS OF THE ALMIGHTY AND OUR ELDERS ✧</div>
      <header className="hero" id="home">
        <div className="mandala m-left">❀</div><div className="mandala m-right">❀</div>
        <div className="hero-inner">
          <div className="temple-mark">ॐ</div>
          <p className="devotional">॥ Sri Parvati Parameshwara Prasanna ॥</p>
          <p className="devotional">॥ Sri Venkateshwara Swamy Prasanna ॥</p>
          <p className="devotional">॥ Sri Shirdi Sai Baba Prasanna ॥</p>
          <p className="devotional">॥ Sri Bhoo Lakshmi Varaha Prasanna ॥</p>
          <div className="fine-line"/>
          <p className="invite-line">WE CORDIALLY INVITE YOU AND YOUR FAMILY TO CELEBRATE THE AUSPICIOUS OCCASION OF OUR NEW HOME</p>
          <h1>Gruhapravesham</h1>
          <div className="home-name">NANDANA VANAM</div>
          <p className="hero-note">With the blessings of the Almighty and our elders, we warmly invite you to join us on this auspicious occasion.</p>
          <div className="family-blessing">
            <span>With the blessings of our elders</span>
            <p>Sri Vysyaraju Vishnumurthy Raju <b>&</b> Smt. Vysyaraju Pramila Rani</p>
            <p>Sri Boyina Laxminarayana <b>&</b> Smt. Boyina Laxmi</p>
            <span className="cordially">Cordially invite you</span>
            <h3>Sri Vysyaraju Raviraj</h3><b className="amp">&</b><h3>Smt. Vysyaraju Srivalli</h3>
          </div>
          <div className="date-plaque"><CalendarDays size={18}/><span>{dateLabel.toUpperCase()}</span></div>
          <a className="scroll-cue" href="#events"><ArrowDown size={16}/> EXPLORE INVITATION</a>
        </div>
      </header>

      <section className="countdown section-pad">
        <SectionTitle eyebrow="A DAY OF NEW BEGINNINGS" title="Counting Down to Our Special Day"/>
        {countdown.arrived ? <h3 className="arrived">{Date.now() < Date.UTC(2026,11,25,18,30) ? 'THE SPECIAL DAY HAS ARRIVED!' : 'THANK YOU FOR CELEBRATING WITH US.'}</h3> :
          <div className="timer-grid">{[['DAYS', countdown.days], ['HOURS', countdown.hours], ['MINUTES', countdown.minutes], ['SECONDS', countdown.seconds]].map(([label, value]) =>
            <div className="timer-tile" key={label}><strong>{String(value).padStart(2, '0')}</strong><span>{label}</span></div>)}</div>}
        <p className="timezone-note">25 DECEMBER 2026 · INDIA STANDARD TIME</p>
      </section>

      <section className="events section-pad" id="events">
        <SectionTitle eyebrow="AUSPICIOUS CELEBRATIONS" title="The Day's Sacred Moments"/>
        <p className="section-intro">We would be honoured by your presence throughout these special moments.</p>
        <div className="event-grid">{events.map(ev => <article className="event-card" key={ev.n}>
          <div className="event-number">EVENT {ev.n}</div><div className="event-art">{ev.art}</div><div className="event-detail">{ev.detail}</div>
          <h3>{ev.title}</h3><div className="event-meta"><span><CalendarDays size={15}/> 25 December 2026</span><span><Clock3 size={15}/> {ev.time}</span></div>
          <p>{ev.desc}</p><div className="card-flourish">✧ ❀ ✧</div>
        </article>)}</div>
      </section>

      <section className="venue section-pad">
        <SectionTitle eyebrow="WE LOOK FORWARD TO WELCOMING YOU" title="The Venue"/>
        <div className="venue-panel">
          <div className="venue-art"><div className="arch-illustration"><span>🌿 🌼 🌿</span><div className="building">⌂<small>BOMMARILLU<br/>BRINDAVAN</small></div><div className="lamps">🪔　🪔</div></div></div>
          <div className="venue-copy"><div className="venue-icon"><MapPin size={22}/></div><h3>BOMMARILLU BRINDAVAN</h3>
            <p>Block B, Room No. 202,<br/>Road No. 7, RR Homes Main Road,<br/>Ameenpur, Miyapur,<br/>Hyderabad, Telangana – 502033.</p>
            <div className="venue-actions"><a href={MAP_URL} target="_blank" rel="noreferrer">VIEW LOCATION <ExternalLink size={15}/></a><a href={MAP_URL} target="_blank" rel="noreferrer">GET DIRECTIONS <MapPin size={15}/></a></div>
          </div>
        </div>
      </section>

      <section className="rsvp section-pad" id="rsvp">
        <SectionTitle eyebrow="KINDLY RSVP" title="Your Blessings Mean the World"/>
        <p className="section-intro">Your presence and blessings will make our celebration even more special.</p>
        <form className="rsvp-form" onSubmit={submitRsvp}>
          <label>Guest Name<input value={name} onChange={e => setName(e.target.value)} placeholder="Enter your full name" required minLength={2} maxLength={100}/></label>
          <label>Mobile Number<input value={mobile} onChange={e => setMobile(e.target.value)} placeholder="Enter mobile number" required inputMode="tel" maxLength={20}/></label>
          <label>Number of Guests<input type="number" value={guests} onChange={e => setGuests(e.target.value)} min="1" max="30" required/></label>
          <label>Optional Message<textarea value={message} onChange={e => setMessage(e.target.value)} placeholder="Write a message for the family..." rows={3} maxLength={500}/></label>
          <div className="rsvp-buttons"><button type="submit" onClick={() => setStatus('attending')} disabled={submitting}><Heart size={16}/> I'LL BE THERE</button><button type="button" className="secondary" disabled={submitting} onClick={() => { setStatus('unable'); document.querySelector('.rsvp-form')?.requestSubmit() }}>UNABLE TO ATTEND</button></div>
          {submitting && <p className="form-note">Submitting your RSVP…</p>}
          {error && <p className="form-error" role="alert">{error}</p>}
          {confirmation && <p className="form-success" role="status"><CheckCircle2 size={18}/>{confirmation}</p>}
        </form>
        <p className="privacy-note">Your RSVP details are shared with the hosts for event planning.</p>
      </section>

      <section className="save-date section-pad">
        <div className="save-date-inner"><CalendarDays size={30}/><div><span>MARK YOUR CALENDAR</span><h2>Save the Date</h2><p>Friday, 25 December 2026 · 5:00 AM IST</p></div><a href={calendarUrl()} target="_blank" rel="noreferrer">SAVE THE DATE <ExternalLink size={15}/></a></div>
      </section>

      <footer className="closing section-pad">
        <div className="closing-flower">❀</div><p className="closing-quote">“We cordially invite you and your family to join us on this auspicious occasion and bless our new home.”</p>
        <div className="closing-house">🏡　🐄🐄　🪷　🪔</div>
        <h3>Sri Vysyaraju Raviraj</h3><span className="closing-amp">&</span><h3>Smt. Vysyaraju Srivalli</h3>
        <p className="shubham">॥ शुभं भवतु ॥</p>
        <div className="footer-line"/>
        <p className="greatest-gift">YOUR PRESENCE AND BLESSINGS ARE OUR GREATEST GIFT.</p>
        <a href="#home" className="back-top">BACK TO TOP ↑</a>
      </footer>
    </main>
  </>
}