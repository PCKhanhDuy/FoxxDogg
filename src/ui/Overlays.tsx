import { useEffect, useMemo, useRef, useState } from 'react'
import { Bell, Bird, Gift, Check, Clock, DoorOpen, Heart, Megaphone, Users, RotateCcw, Home as HomeIcon, ScanEye,
  Ear, Send, SkipForward, Vote, X, Crown, Ghost } from 'lucide-react'
import { ROLES } from '../game/roles'
import { castVote, crowNeed, guessFoxes, inspect, isFox, sendChat, voteCounts } from '../game/sim'
import { MAP, roomById, roomName } from '../game/map'
import type { Sprites } from '../game/sprites'
import type { Game, Player } from '../game/types'
import type { Item } from '../game/outfits'

const avatar = (spr: Sprites, p: Player, trueForm = false) => (trueForm && isFox(p) ? spr.foxUrl : spr.dogUrl[p.id])

/* ===================== Báo vai đầu ván ===================== */

export function RoleReveal({ g, spr, onGo }: { g: Game; spr: Sprites; onGo: () => void }) {
  const p = g.players[g.meId]
  const role = ROLES[p.role]
  const allies = g.players.filter((q) => isFox(p) && isFox(q) && q.id !== p.id)
  useEffect(() => {
    const t = setTimeout(onGo, 9000)
    return () => clearTimeout(t)
  }, [onGo])
  return (
    <div className={`reveal reveal--${role.team}`} onClick={onGo}>
      <p className="reveal__pre">Đêm nay bạn là</p>
      <img className="reveal__art" src={isFox(p) ? spr.foxUrl : spr.dogUrl[p.id]} alt="" />
      <h2 className="reveal__name">{role.name}</h2>
      <p className="reveal__short">{role.short}</p>
      <p className="reveal__goal">{role.goal}</p>
      {allies.length > 0 && (
        <p className="reveal__allies">
          Đồng bọn: <b>{allies.map((a) => a.name).join(', ')}</b>
        </p>
      )}
      {p.lover !== undefined && (
        <p className="reveal__allies reveal__lover">
          <Heart size={16} /> Người thương: <b>{g.players[p.lover].name}</b> — sống cùng sống, gục cùng gục.
        </p>
      )}
      {role.team !== 'cao' && role.id !== 'cho' && <p className="reveal__allies">Ngoài mặt bạn vẫn là Chó Cỏ như mọi người.</p>}
      <button className="btn btn--primary btn--lg" onClick={onGo}>
        Vào việc
      </button>
    </div>
  )
}

/* ===================== Bị cắn ===================== */

export function DeathCard({ g, spr }: { g: Game; spr: Sprites }) {
  const d = g.myDeath!
  const k = g.players[d.killerId]
  return (
    <div className="death">
      <img src={isFox(k) ? spr.foxUrl : spr.dogUrl[k.id]} alt="" />
      <div>
        <h3>{k.role === 'cho-nv' ? (k.id === g.meId ? 'Bắt nhầm rồi!' : 'Bạn bị bắt rồi!') : 'Bạn bị cắn rồi!'}</h3>
        <p>
          {k.id === g.meId ? 'Bạn bắt nhầm người ngay.' : <>Thủ phạm: <b>{k.name}</b>{isFox(k) || k.role === 'cho-nv' ? ` (${ROLES[k.role].name})` : ' — nhìn thì giống vậy…'}.</>} Giờ bạn là hồn ma{ROLES[g.players[g.meId].role].realTasks ? ' — vẫn làm việc giúp nhà được.' : '.'}
        </p>
      </div>
    </div>
  )
}

/* ===================== Họp gia đình ===================== */

export function MeetingView({ g, spr, onChange }: { g: Game; spr: Sprites; onChange: () => void }) {
  const m = g.meeting!
  const me = g.players[g.meId]
  const s = g.settings
  const voting = m.t >= s.discussTime
  const left = Math.max(0, Math.ceil((voting ? s.discussTime + s.voteTime : s.discussTime) - m.t))
  const total = voting ? s.voteTime : s.discussTime
  const frac = Math.max(0, Math.min(1, left / total))
  const [sel, setSel] = useState<number | null>(null)
  const [text, setText] = useState('')
  // chiêu họp: Thám Tử soi, Quạ đoán
  const meetSkill = ROLES[me.role].meetSkill
  const [mode, setMode] = useState<null | 'inspect' | 'guess'>(null)
  const [picks, setPicks] = useState<number[]>([])
  const notes = m.notes[me.id] ?? []
  const need = crowNeed(g)
  const pickCard = (id: number) => {
    if (mode === 'inspect') {
      inspect(g, me, id)
      setMode(null)
      onChange()
    } else if (mode === 'guess') {
      setPicks((ps) => (ps.includes(id) ? ps.filter((x) => x !== id) : [...ps, id].slice(-need)))
    } else setSel(id)
  }
  const chatRef = useRef<HTMLDivElement>(null)
  const myVote = m.votes[me.id]
  const body = m.bodyId !== undefined ? g.players[m.bodyId] : undefined
  const caller = g.players[m.callerId]

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
  }, [m.chat.length])

  const send = () => {
    if (!text.trim()) return
    sendChat(g, text)
    setText('')
    onChange()
  }
  const vote = (t: number | 'skip') => {
    castVote(g, me.id, t)
    setSel(null)
    onChange()
  }

  return (
    <div className="meet">
      <header className="meet__head">
        <div className="meet__title">
          {m.reason === 'report' ? <Megaphone size={22} /> : <Bell size={22} />}
          <div>
            <h2>{m.reason === 'report' ? `Phát hiện ${body?.name} nằm bất động!` : `${caller.name} ${MAP.bellVerb} gọi mọi người họp`}</h2>
            <p>
              {m.reason === 'report' ? `${caller.name} báo · ở ${body ? roomName(g.bodies.find((b) => b.id === body.id)?.x ?? 0, g.bodies.find((b) => b.id === body.id)?.y ?? 0) : ''}` : `Họp khẩn ở ${roomById(MAP.bellRoom).name}`}
            </p>
          </div>
        </div>
        <div className={`meet__timer ${voting ? 'is-vote' : ''}`}>
          <span>{voting ? 'Bỏ phiếu' : 'Bàn bạc'}</span>
          <b>{left}s</b>
          <i style={{ transform: `scaleX(${frac})` }} />
        </div>
      </header>

      <div className="meet__main">
        <div className="meet__grid">
          {g.players.map((p) => {
            const voted = m.votes[p.id] !== undefined
            const canPick = (mode ? true : voting && myVote === undefined) && me.alive && p.alive && p.id !== me.id
            return (
              <button
                key={p.id}
                className={`pcard ${!p.alive ? 'is-dead' : ''} ${sel === p.id || picks.includes(p.id) ? 'is-sel' : ''} ${mode ? 'is-picking' : ''} ${p.id === me.id ? 'is-me' : ''} ${isFox(me) && isFox(p) && p.id !== me.id ? 'is-ally' : ''}`}
                disabled={!canPick}
                onClick={() => pickCard(p.id)}
              >
                <img src={avatar(spr, p)} alt="" />
                <span className="pcard__name">{p.name}</span>
                <span className="pcard__room">{p.alive ? m.where[p.id] : 'Đã mất'}</span>
                {!p.alive && (
                  <b className="pcard__dead">
                    <X size={20} strokeWidth={3} />
                  </b>
                )}
                {voted && p.alive && (
                  <b className="pcard__voted">
                    <Check size={12} strokeWidth={3} />
                  </b>
                )}
                {p.id === m.callerId && (
                  <b className="pcard__caller">{m.reason === 'report' ? <Megaphone size={12} /> : <Bell size={12} />}</b>
                )}
              </button>
            )
          })}
        </div>

        {me.alive && meetSkill && (
          <div className="meet__power">
            {meetSkill === 'inspect' && !me.meetUsed && (
              <button className={`btn ${mode === 'inspect' ? 'btn--primary' : 'btn--ghost'}`} onClick={() => setMode(mode === 'inspect' ? null : 'inspect')}>
                <ScanEye size={18} /> {mode === 'inspect' ? 'Chạm một người để soi' : 'Thám Tử: soi 1 người'}
              </button>
            )}
            {meetSkill === 'guess' && !me.meetUsed && (
              <>
                <button
                  className={`btn ${mode === 'guess' ? 'btn--primary' : 'btn--ghost'}`}
                  onClick={() => {
                    setMode(mode === 'guess' ? null : 'guess')
                    setPicks([])
                  }}
                >
                  <Bird size={18} /> {mode === 'guess' ? `Chọn ${need} người là Cáo (${picks.length}/${need})` : `Quạ: đoán ${need} con Cáo`}
                </button>
                {mode === 'guess' && picks.length === need && (
                  <button
                    className="btn btn--danger"
                    onClick={() => {
                      if (!confirm(`Chắc chưa? Đoán ${picks.map((id) => g.players[id].name).join(' và ')} là Cáo. Trật là Quạ bay mất.`)) return
                      guessFoxes(g, me, picks)
                      setMode(null)
                      setPicks([])
                      onChange()
                    }}
                  >
                    Đoán luôn
                  </button>
                )}
              </>
            )}
          </div>
        )}
        {notes.length > 0 && (
          <div className="meet__power">
            {notes.map((n) => (
              <p key={n} className="meet__note">
                {n.startsWith('Máy nghe lén') ? <Ear size={14} /> : <ScanEye size={14} />} {n}
              </p>
            ))}
          </div>
        )}

        <div className="meet__vote">
          {!me.alive ? (
            <p className="muted">
              <Ghost size={16} /> Hồn ma chỉ được xem thôi.
            </p>
          ) : myVote !== undefined ? (
            <p className="muted">
              <Check size={16} /> Đã bỏ phiếu: <b>{myVote === 'skip' ? 'Bỏ qua' : g.players[myVote].name}</b>
            </p>
          ) : voting ? (
            <>
              <button className="btn btn--danger" disabled={sel === null} onClick={() => sel !== null && vote(sel)}>
                <Vote size={18} /> {sel !== null ? `Đuổi ${g.players[sel].name}` : 'Chọn một người'}
              </button>
              <button className="btn btn--ghost" onClick={() => vote('skip')}>
                <SkipForward size={18} /> Bỏ qua
              </button>
            </>
          ) : (
            <p className="muted">Bàn bạc trước, {left}s nữa mới được bỏ phiếu.</p>
          )}
        </div>

        <div className="meet__chat">
          <div className="chat" ref={chatRef}>
            {m.chat.length === 0 && <p className="chat__empty">Chưa ai lên tiếng…</p>}
            {m.chat.map((c, i) => {
              const p = g.players[c.from]
              return (
                <div key={i} className={`msg ${c.from === me.id ? 'msg--me' : ''}`}>
                  <img src={spr.dogUrl[p.id]} alt="" />
                  <div>
                    <b>{p.name}</b>
                    <p>{c.text}</p>
                  </div>
                </div>
              )
            })}
          </div>
          <form
            className="chat__input"
            onSubmit={(e) => {
              e.preventDefault()
              send()
            }}
          >
            <input value={text} onChange={(e) => setText(e.target.value)} placeholder={me.alive ? 'Nói gì đó… (gõ tên để tố)' : 'Hồn ma không nói được'} disabled={!me.alive} maxLength={140} />
            <button className="icon-btn icon-btn--solid" disabled={!me.alive || !text.trim()} aria-label="Gửi">
              <Send size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

/* ===================== Đuổi khỏi nhà ===================== */

export function EjectView({ g, spr }: { g: Game; spr: Sprites }) {
  const e = g.eject!
  const p = e.playerId !== null ? g.players[e.playerId] : null
  const counts = useMemo(() => (g.meeting ? voteCounts(g.meeting) : {}), [g.meeting])
  return (
    <div className="eject">
      <div className="eject__stars" aria-hidden />
      <div className="eject__stage">
        <div className="eject__door" aria-hidden>
          <DoorOpen size={64} strokeWidth={1.6} />
        </div>
        {p && <img className="eject__fly" src={g.settings.revealOnEject ? avatar(spr, p, true) : spr.dogUrl[p.id]} alt="" />}
        {!p && <div className="eject__empty">Không ai bị đuổi</div>}
      </div>
      <h2 className="eject__title">{e.title}</h2>
      <p className="eject__sub">{e.sub}</p>
      <div className="eject__votes">
        {Object.entries(counts).map(([k, n]) => (
          <span key={k}>
            {k === 'skip' ? 'Bỏ qua' : g.players[Number(k)].name}: <b>{n}</b>
          </span>
        ))}
      </div>
    </div>
  )
}

/* ===================== Kết thúc ===================== */

const LOG_TONE: Record<string, string> = {
  kill: 'bad',
  grief: 'bad',
  misarrest: 'bad',
  arrest: 'good',
  block: 'good',
  eject: 'meet',
  skip: 'meet',
  meeting: 'meet',
  guess: 'odd',
  sab: 'sab',
  vent: 'sab',
}
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`

export function EndView({ g, spr, onAgain, onHome, newItems = [] }: { g: Game; spr: Sprites; onAgain: () => void; onHome: () => void; newItems?: Item[] }) {
  const w = g.win!
  const iWon = w.winners.includes(g.meId)
  const [tab, setTab] = useState<'roles' | 'log' | 'votes'>('roles')
  const kills = useMemo(() => {
    const c: Record<number, number> = {}
    for (const e of g.log) {
      if (e.kind !== 'kill') continue
      const k = g.players.find((p) => e.text.startsWith(p.name + ' ('))
      if (k) c[k.id] = (c[k.id] ?? 0) + 1
    }
    return c
  }, [g.log, g.players])
  const meets = g.log.filter((e) => e.votes)
  return (
    <div className={`end end--${w.kind}`}>
      <p className="end__pre">{iWon ? 'Bạn thắng!' : 'Bạn thua rồi'}</p>
      <h2 className="end__title">{w.title}</h2>
      <p className="end__text">{w.text}</p>
      {newItems.length > 0 && (
        <div className="end__unlock">
          <Gift size={18} />
          <span>
            Mở khoá đồ mới: <b>{newItems.map((i) => i.name).join(', ')}</b> — vào Tủ đồ ở sảnh để mặc thử
          </span>
        </div>
      )}
      {g.tutorial && (
        <p className="end__coach">
          Xong bài học! Giờ về sảnh, bấm <b>Chơi với máy</b> để chơi thật — thử làm Cáo hay vai đặc biệt xem sao.
        </p>
      )}
      <div className="end__tabs" role="tablist">
        <button className={tab === 'roles' ? 'is-on' : ''} onClick={() => setTab('roles')}>
          <Users size={15} /> Vai
        </button>
        <button className={tab === 'log' ? 'is-on' : ''} onClick={() => setTab('log')}>
          <Clock size={15} /> Diễn biến
        </button>
        <button className={tab === 'votes' ? 'is-on' : ''} onClick={() => setTab('votes')}>
          <Vote size={15} /> Phiếu bầu
        </button>
      </div>
      {tab === 'log' && (
        <ol className="end__log">
          {g.log.length === 0 && <li className="muted">Ván êm ru, không có gì đáng kể.</li>}
          {g.log.map((e, i) => (
            <li key={i} className={`lg lg--${LOG_TONE[e.kind] ?? 'meet'}`}>
              <time>{mmss(e.t)}</time>
              <span>{e.text}</span>
            </li>
          ))}
        </ol>
      )}
      {tab === 'votes' && (
        <div className="end__votes">
          {meets.length === 0 && <p className="muted">Chưa có buổi họp nào.</p>}
          {meets.map((e, i) => (
            <div key={i} className="vmeet">
              <h4>
                Buổi họp {i + 1} · {e.text}
              </h4>
              <div className="vmeet__rows">
                {Object.entries(e.votes!).map(([from, to]) => {
                  const a = g.players[Number(from)]
                  return (
                    <div key={from} className={`vrow ${to !== 'skip' && isFox(g.players[to]) ? 'is-hit' : ''}`}>
                      <img src={spr.dogUrl[a.id]} alt="" />
                      <b>{a.name}</b>
                      <span className="vrow__arrow">→</span>
                      <span>{to === 'skip' ? 'Bỏ qua' : g.players[to].name}</span>
                    </div>
                  )
                })}
                {Object.keys(e.votes!).length === 0 && <p className="muted">Không ai bỏ phiếu.</p>}
              </div>
            </div>
          ))}
        </div>
      )}
      {tab === 'roles' && <div className="end__list">
        {g.players.map((p) => (
          <div key={p.id} className={`erow ${w.winners.includes(p.id) ? 'is-win' : ''} erow--${ROLES[p.role].team}`}>
            <img src={avatar(spr, p, true)} alt="" />
            <div>
              <b>
                {p.name}
                {p.id === g.meId && ' (bạn)'}
              </b>
              <small>
                {ROLES[p.role].name} · {p.alive ? 'Còn sống' : (p.fate ?? 'Đã gục')}
                {kills[p.id] ? ` · cắn ${kills[p.id]}` : ''}
                {p.lover !== undefined ? ` · thương ${g.players[p.lover].name}` : ''}
              </small>
            </div>
            {w.winners.includes(p.id) && <Crown size={18} />}
          </div>
        ))}
      </div>}
      <div className="end__btns">
        <button className="btn btn--primary btn--lg" onClick={onAgain}>
          <RotateCcw size={18} /> Chơi lại
        </button>
        <button className="btn btn--ghost btn--lg" onClick={onHome}>
          <HomeIcon size={18} /> Về sảnh
        </button>
      </div>
    </div>
  )
}
