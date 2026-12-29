import { useEffect, useMemo, useRef, useState } from 'react'
import SpaceInvaders from './SpaceInvaders'
import './GameHub.css'

const games = [
  { name: 'Space Invaders', icon: '👾', description: 'Defend Earth from the alien fleet.' },
  { name: 'Super Mario', icon: '🍄', description: 'Jump, collect coins, and avoid obstacles.' },
  { name: 'Basketball', icon: '🏀', description: 'Set your aim and power, then shoot for the hoop.' },
  { name: 'Chess', icon: '♟️', description: 'Play a full two-player chess game with legal moves.' },
]

function MarioGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameRef = useRef({ x: 70, y: 270, vy: 0, onGround: true, coins: 0, lives: 3, running: false, keys: new Set<string>(), obstacles: [390, 650, 930], collected: new Set<number>() })
  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [status, setStatus] = useState<'ready' | 'playing' | 'over' | 'won'>('ready')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (status !== 'playing') return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let raf = 0
    let last = 0
    const world = gameRef.current
    const draw = (now: number) => {
      const dt = Math.min((now - (last || now)) / 16.67, 2)
      last = now
      const camera = Math.max(0, world.x - 150)
      ctx.clearRect(0, 0, 760, 360)
      const sky = ctx.createLinearGradient(0, 0, 0, 360)
      sky.addColorStop(0, '#7dd3fc'); sky.addColorStop(1, '#dbeafe')
      ctx.fillStyle = sky; ctx.fillRect(0, 0, 760, 360)
      ctx.fillStyle = '#86efac'
      for (let i = 0; i < 12; i++) { const x = ((i * 150 - camera * .35) % 900 + 900) % 900; ctx.beginPath(); ctx.arc(x, 285, 45, Math.PI, 0); ctx.fill() }
      ctx.fillStyle = '#a16207'; ctx.fillRect(0, 315, 760, 45)
      ctx.fillStyle = '#65a30d'; ctx.fillRect(0, 315, 760, 8)
      for (let x = 100; x < 1500; x += 220) { const sx = x - camera; if (sx > -40 && sx < 800) { ctx.fillStyle = '#b45309'; ctx.fillRect(sx, 210, 38, 38); ctx.fillStyle = '#fef08a'; ctx.font = '24px sans-serif'; ctx.fillText('?', sx + 10, 239) } }
      for (let i = 0; i < 12; i++) {
        const x = 180 + i * 115 - camera
        if (!world.collected.has(i)) { ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(x, 245 + Math.sin(now / 180 + i) * 5, 9, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#ca8a04'; ctx.stroke() }
      }
      if (world.keys.has('ArrowRight')) world.x += 3.2 * dt
      if (world.keys.has('ArrowLeft')) world.x = Math.max(20, world.x - 3.2 * dt)
      if (world.keys.has(' ') && world.onGround) { world.vy = -11; world.onGround = false }
      world.vy += .52 * dt
      world.y += world.vy * dt
      if (world.y >= 270) { world.y = 270; world.vy = 0; world.onGround = true }
      for (let i = 0; i < 12; i++) {
        const coinX = 180 + i * 115
        if (!world.collected.has(i) && Math.abs(world.x - coinX) < 23 && Math.abs(world.y - 270) < 65) { world.collected.add(i); world.coins += 1; setScore(world.coins) }
      }
      for (const obstacle of world.obstacles) {
        const sx = obstacle - camera
        if (sx > -35 && sx < 780) { ctx.fillStyle = '#92400e'; ctx.fillRect(sx, 285, 30, 30); ctx.fillStyle = '#f97316'; ctx.fillRect(sx + 5, 290, 20, 8) }
        if (Math.abs(world.x - obstacle) < 25 && world.y > 240) { world.lives -= 1; setLives(world.lives); world.x = Math.max(40, world.x - 65); world.y = 270; world.vy = 0; if (world.lives <= 0) { setStatus('over'); return } }
      }
      const heroX = world.x - camera
      ctx.fillStyle = '#dc2626'; ctx.fillRect(heroX - 12, world.y - 12, 24, 24)
      ctx.fillStyle = '#7f1d1d'; ctx.fillRect(heroX - 12, world.y - 18, 24, 8)
      ctx.fillStyle = '#fde68a'; ctx.fillRect(heroX - 5, world.y - 7, 13, 12)
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(heroX - 11, world.y + 12, 22, 8)
      ctx.fillStyle = '#334155'; ctx.font = 'bold 14px sans-serif'; ctx.fillText('COINS: ' + world.coins, 18, 25)
      if (world.x > 1450) { setStatus('won'); return }
      raf = window.requestAnimationFrame(draw)
    }
    raf = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(raf)
  }, [status, tick])

  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (['ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault(); gameRef.current.keys.add(e.key) }
    const up = (e: KeyboardEvent) => gameRef.current.keys.delete(e.key)
    window.addEventListener('keydown', down); window.addEventListener('keyup', up)
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up) }
  }, [])

  const start = () => {
    gameRef.current = { x: 70, y: 270, vy: 0, onGround: true, coins: 0, lives: 3, running: true, keys: new Set(), obstacles: [390, 650, 930, 1190], collected: new Set() }
    setScore(0); setLives(3); setStatus('playing'); setTick(v => v + 1)
  }
  return <div className="arcade-game">
    <div className="arcade-stats"><span>COINS <b>{score}</b></span><span>LIVES <b>{'♥'.repeat(lives)}</b></span></div>
    <div className="mario-screen"><canvas ref={canvasRef} width={760} height={360} aria-label="Platform game. Use left and right arrows to move and spacebar to jump." />{status !== 'playing' && <div className="arcade-overlay"><strong>{status === 'won' ? 'LEVEL COMPLETE!' : status === 'over' ? 'GAME OVER' : 'READY?'}</strong><span>{status === 'ready' ? 'Jump over obstacles and collect all the coins.' : status === 'won' ? 'You reached the finish!' : 'Give it another try.'}</span><button onClick={start}>{status === 'ready' ? 'Start Game' : 'Play Again'}</button></div>}</div>
    <p className="arcade-help">Keyboard: ← / → move · Spacebar jump. Keep moving to reach the finish.</p>
  </div>
}

function BasketballGame() {
  const [angle, setAngle] = useState(48)
  const [power, setPower] = useState(65)
  const [score, setScore] = useState(0)
  const [attempts, setAttempts] = useState(0)
  const [message, setMessage] = useState('Adjust your shot, then press Shoot!')
  const [shot, setShot] = useState(0)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.clearRect(0, 0, 620, 300)
    ctx.fillStyle = '#dbeafe'; ctx.fillRect(0, 0, 620, 300)
    ctx.fillStyle = '#c08457'; ctx.fillRect(0, 245, 620, 55)
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 260); ctx.lineTo(620, 260); ctx.stroke()
    ctx.fillStyle = '#64748b'; ctx.fillRect(495, 92, 9, 155)
    ctx.fillStyle = '#fff'; ctx.fillRect(448, 100, 52, 7)
    ctx.strokeStyle = '#ea580c'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(445, 117, 24, 6, 0, 0, Math.PI); ctx.stroke()
    ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(445, 117); ctx.lineTo(445, 148); ctx.stroke()
    ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(120, 225, 14, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = '#7c2d12'; ctx.beginPath(); ctx.moveTo(106,225);ctx.lineTo(134,225);ctx.moveTo(120,211);ctx.lineTo(120,239);ctx.stroke()
    if (shot > 0) {
      const x = 120 + (445 - 120) * Math.min(1, shot / 40)
      const ideal = Math.abs(angle - 48) <= 5 && Math.abs(power - 65) <= 8
      const y = 225 - Math.sin(Math.PI * Math.min(1, shot / 40)) * (ideal ? 135 : 85) - shot * (power / 220)
      ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.arc(x, y, 13, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = '#7c2d12'; ctx.beginPath(); ctx.moveTo(x-13,y);ctx.lineTo(x+13,y);ctx.moveTo(x,y-13);ctx.lineTo(x,y+13);ctx.stroke()
    }
  }, [angle, power, shot])

  useEffect(() => {
    if (shot <= 0) return
    if (shot >= 40) {
      const made = Math.abs(angle - 48) <= 5 && Math.abs(power - 65) <= 8
      setAttempts(v => v + 1)
      if (made) { setScore(v => v + 1); setMessage('Swish! Great shot!') } else setMessage('Missed! Adjust your angle and power.')
      const t = window.setTimeout(() => setShot(0), 900)
      return () => window.clearTimeout(t)
    }
    const t = window.setTimeout(() => setShot(v => v + 1), 25)
    return () => window.clearTimeout(t)
  }, [shot, angle, power])

  return <div className="arcade-game">
    <div className="arcade-stats"><span>MADE <b>{score}</b></span><span>ATTEMPTS <b>{attempts}</b></span><span>ACCURACY <b>{attempts ? Math.round(score / attempts * 100) : 0}%</b></span></div>
    <canvas ref={canvasRef} className="basketball-court" width={620} height={300} aria-label="Basketball shot animation" />
    <div className="basketball-settings">
      <label>Shot angle: <b>{angle}°</b><input type="range" min="25" max="70" value={angle} onChange={e => setAngle(Number(e.target.value))} /></label>
      <label>Shot power: <b>{power}%</b><input type="range" min="30" max="100" value={power} onChange={e => setPower(Number(e.target.value))} /></label>
    </div>
    <p className="basketball-message" role="status">{message}</p>
    <button disabled={shot > 0} onClick={() => { setShot(1) }}>Shoot</button>
    <button className="arcade-secondary" onClick={() => { setScore(0); setAttempts(0); setShot(0); setAngle(48); setPower(65); setMessage('New game! Adjust your shot, then press Shoot.') }}>New Game</button>
    <p className="arcade-help">Tip: try an angle near 48° and power near 65% for a clean shot.</p>
  </div>
}

// Chess uses a 0x88 board so moves crossing an edge are easy to reject.
type ChessState = { b: string[]; t: 1 | -1; c: number; ep: number; half: number; full: number }
type ChessMove = [number, number, string?, string?]
const chessDirs: Record<string, number[]> = { n: [-33,-31,-18,-14,14,18,31,33], b: [-17,-15,15,17], r: [-16,-1,1,16], q: [-17,-16,-15,-1,1,15,16,17], k: [-17,-16,-15,-1,1,15,16,17] }
const onBoard = (i: number) => i >= 0 && i < 128 && (i & 0x88) === 0
const pieceSide = (p: string) => !p || p === '.' ? 0 : p === p.toUpperCase() ? 1 : -1
const squareName = (i: number) => 'abcdefgh'[i & 7] + (8 - (i >> 4))
const parseChessFen = (): ChessState => { const b = Array(128).fill('.') as string[]; const rows = ['rnbqkbnr','pppppppp','........','........','........','........','PPPPPPPP','RNBQKBNR']; rows.forEach((row, r) => [...row].forEach((piece, c) => { b[r * 16 + c] = piece })); return { b, t: 1, c: 15, ep: -1, half: 0, full: 1 } }
const inCheck = (s: ChessState, color: 1 | -1 = s.t) => {
  const king = s.b.indexOf(color === 1 ? 'K' : 'k')
  if (king < 0) return true
  for (let f = 0; f < 128; f++) {
    if (!onBoard(f) || pieceSide(s.b[f]) !== -color) continue
    const p = s.b[f].toLowerCase()
    if (p === 'p') { if (king === f - 16 * (-color) - 1 || king === f - 16 * (-color) + 1) return true; continue }
    for (const d of (chessDirs[p] || [])) {
      for (let t = f + d; onBoard(t); t += d) { if (t === king) return true; if (s.b[t] !== '.' || p === 'n' || p === 'k') break }
    }
  }
  return false
}
const applyChessMove = (s: ChessState, m: ChessMove): ChessState => {
  const [f,t,promo,flag] = m
  const b = [...s.b], piece = b[f], captured = b[t]
  let c = s.c
  b[f] = '.'
  b[t] = promo ? (s.t === 1 ? promo.toUpperCase() : promo) : piece
  if (flag === 'ep') b[t + 16 * s.t] = '.'
  if (flag === 'castle') { const rf = t > f ? f + 3 : f - 4, rt = t > f ? f + 1 : f - 1; b[rt] = b[rf]; b[rf] = '.' }
  if (piece === 'K') c &= ~3
  if (piece === 'k') c &= ~12
  const rookBit: Record<number, number> = { 119: 1, 112: 2, 7: 4, 0: 8 }
  if (piece.toLowerCase() === 'r') c &= ~(rookBit[f] || 0)
  if (captured.toLowerCase() === 'r') c &= ~(rookBit[t] || 0)
  return { b, t: s.t === 1 ? -1 : 1, c, ep: piece.toLowerCase() === 'p' && Math.abs(t-f) === 32 ? (t+f)/2 : -1, half: piece.toLowerCase() === 'p' || captured !== '.' || flag === 'ep' ? 0 : s.half+1, full: s.full + (s.t === -1 ? 1 : 0) }
}
const pseudoChessMoves = (s: ChessState): ChessMove[] => {
  const out: ChessMove[] = []
  for (let f = 0; f < 128; f++) {
    if (!onBoard(f) || pieceSide(s.b[f]) !== s.t) continue
    const p = s.b[f].toLowerCase()
    const add = (t: number, flag = '') => {
      if (s.b[t].toLowerCase() === 'k') return
      if (p === 'p' && (t >> 4 === 0 || t >> 4 === 7)) for (const q of ['q','r','b','n']) out.push([f,t,q,flag])
      else out.push([f,t,'',flag])
    }
    if (p === 'p') {
      const t = f - 16 * s.t
      if (onBoard(t) && s.b[t] === '.') { add(t); const u = t - 16 * s.t; if ((f >> 4) === (s.t === 1 ? 6 : 1) && s.b[u] === '.') add(u) }
      for (const d of [-1,1]) { const u = t+d; if (!onBoard(u)) continue; if (pieceSide(s.b[u]) === -s.t) add(u); else if (u === s.ep && s.b[u] === '.' && s.b[u+16*s.t] === (s.t === 1 ? 'p' : 'P')) add(u,'ep') }
    } else {
      for (const d of (chessDirs[p] || [])) for (let t = f+d; onBoard(t); t += d) { if (pieceSide(s.b[t]) === s.t) break; add(t); if (s.b[t] !== '.' || p === 'n' || p === 'k') break }
      const home = s.t === 1 ? 116 : 4, rook = s.t === 1 ? 'R' : 'r', bits = s.t === 1 ? [1,2] : [4,8]
      if (p === 'k' && f === home && !inCheck(s)) {
        if ((s.c & bits[0]) && s.b[f+3] === rook && s.b[f+1] === '.' && s.b[f+2] === '.' && !isAttacked(s,f+1,-s.t) && !isAttacked(s,f+2,-s.t)) add(f+2,'castle')
        if ((s.c & bits[1]) && s.b[f-4] === rook && s.b[f-1] === '.' && s.b[f-2] === '.' && s.b[f-3] === '.' && !isAttacked(s,f-1,-s.t) && !isAttacked(s,f-2,-s.t)) add(f-2,'castle')
      }
    }
  }
  return out
}
const isAttacked = (s: ChessState, target: number, by: number) => {
  for (let f=0; f<128; f++) {
    if (!onBoard(f) || pieceSide(s.b[f]) !== by) continue
    const p=s.b[f].toLowerCase()
    if (p==='p') { if (target===f-16*by-1 || target===f-16*by+1) return true; continue }
    for (const d of (chessDirs[p] || [])) for (let t=f+d; onBoard(t); t+=d) { if(t===target)return true; if(s.b[t]!=='.'||p==='n'||p==='k')break }
  }
  return false
}
const legalChessMoves = (s: ChessState) => pseudoChessMoves(s).filter(m => !inCheck(applyChessMove(s,m), s.t))
const chessTerminal = (s: ChessState, moves: ChessMove[]) => moves.length ? '' : inCheck(s) ? 'Checkmate!' : 'Draw by stalemate.'

function ChessGame() {
  const [history, setHistory] = useState<ChessState[]>([parseChessFen()])
  const [selected, setSelected] = useState(-1)
  const [promotion, setPromotion] = useState<ChessMove[]>([])
  const state = history[history.length - 1]
  const moves = useMemo(() => legalChessMoves(state), [state])
  const terminal = chessTerminal(state, moves)
  const destinations = moves.filter(m => m[0] === selected).map(m => m[1])
  const play = (m: ChessMove) => { setHistory(h => [...h, applyChessMove(h[h.length-1], m)]); setSelected(-1); setPromotion([]) }
  const click = (i: number) => {
    if (promotion.length || terminal) return
    if (pieceSide(state.b[i]) === state.t) { setSelected(i); return }
    const choices = moves.filter(m => m[0] === selected && m[1] === i)
    if (choices.length > 1) setPromotion(choices)
    else if (choices.length === 1) play(choices[0])
    else setSelected(-1)
  }
  const glyph: Record<string,string> = { K:'♔',Q:'♕',R:'♖',B:'♗',N:'♘',P:'♙',k:'♚',q:'♛',r:'♜',b:'♝',n:'♞',p:'♟︎',' .':'', '.':'' }
  return <div className="chess-game">
    <p className="chess-status" role="status">{terminal || (inCheck(state) ? (state.t === 1 ? 'White' : 'Black') + ' is in check.' : (state.t === 1 ? 'White' : 'Black') + ' to move.')}</p>
    <div className="chess-board" role="grid" aria-label="Chess board">
      {Array.from({length:64},(_,j)=>(j>>3)*16+(j&7)).map(i => <button key={i} className={'chess-square '+((((i>>4)+(i&7))%2)?'dark':'light')+(selected===i?' selected':'')+(destinations.includes(i)?' destination':'')} onClick={()=>click(i)} aria-label={squareName(i)+' '+(state.b[i]==='.'?'empty':state.b[i])}>
        <span>{glyph[state.b[i]]}</span>
        {(i&7)===0&&<small>{8-(i>>4)}</small>}{(i>>4)===7&&<em>{squareName(i)[0]}</em>}
      </button>)}
    </div>
    {promotion.length>0&&<div className="promotion-picker"><span>Promote pawn to:</span>{promotion.map(m=><button key={m[2]} onClick={()=>play(m)}>{({q:'Queen',r:'Rook',b:'Bishop',n:'Knight'})[m[2] || 'q']}</button>)}</div>}
    <div className="chess-controls"><button disabled={history.length===1} onClick={()=>{setHistory(h=>h.slice(0,-1));setSelected(-1);setPromotion([])}}>Undo move</button><button onClick={()=>{setHistory([parseChessFen()]);setSelected(-1);setPromotion([])}}>New game</button></div>
    <p className="arcade-help">Select a piece, then select a highlighted square. Two-player local chess. Pawns promote automatically through a choice menu.</p>
  </div>
}

export default function GameHub() {
  const [selected, setSelected] = useState('')
  const icon = games.find(g => g.name === selected)?.icon || ''
  return <section className="game-hub card" aria-label="Games corner">
    <div className="game-hub-header">
      <div><p className="game-hub-kicker">TAKE A BREAK</p><h2>Games Corner</h2><p className="section-description">Four games are always available. Choose one whenever you like—your task progress does not unlock or hide them.</p></div>
      <label>Choose a game<select value={selected} onChange={e => setSelected(e.target.value)}><option value="">Select a game</option>{games.map(g => <option key={g.name} value={g.name}>{g.icon} {g.name}</option>)}</select></label>
    </div>
    {!selected ? <div className="game-choice-grid">{games.map(g => <button key={g.name} className="game-choice" onClick={() => setSelected(g.name)}><span>{g.icon}</span><strong>{g.name}</strong><small>{g.description}</small><small className="play-now">Play now →</small></button>)}</div> :
      <div className="game-stage"><div className="game-stage-heading"><h3>{icon} {selected}</h3><button className="game-back" onClick={() => setSelected('')}>← All games</button></div>
        {selected === 'Space Invaders' && <SpaceInvaders />}
        {selected === 'Super Mario' && <MarioGame />}
        {selected === 'Basketball' && <BasketballGame />}
        {selected === 'Chess' && <ChessGame />}
      </div>}
  </section>
}
