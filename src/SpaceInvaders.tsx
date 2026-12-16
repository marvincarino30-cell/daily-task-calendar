import { useEffect, useRef, useState } from 'react'
import './SpaceInvaders.css'

type Alien = { x: number; y: number; alive: boolean }
type Shot = { x: number; y: number; fromPlayer: boolean }
type GameState = { shipX: number; aliens: Alien[]; shots: Shot[]; direction: number; lastShot: number; lastEnemyShot: number; score: number; lives: number; wave: number; keys: Set<string>; touch: number }

const WIDTH = 720
const HEIGHT = 420

function makeWave(wave: number): GameState {
  const aliens: Alien[] = []
  const rows = Math.min(3 + Math.floor((wave - 1) / 2), 5)
  const cols = 8
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) aliens.push({ x: 86 + col * 76, y: 54 + row * 48, alive: true })
  }
  return { shipX: WIDTH / 2, aliens, shots: [], direction: 1, lastShot: 0, lastEnemyShot: 0, score: 0, lives: 3, wave, keys: new Set(), touch: 0 }
}

export default function SpaceInvaders() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const gameRef = useRef<GameState>(makeWave(1))
  const [status, setStatus] = useState<'ready' | 'playing' | 'paused' | 'over'>('ready')
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(() => Number(localStorage.getItem('spaceInvadersBest') || 0))
  const [lives, setLives] = useState(3)
  const [wave, setWave] = useState(1)
  const [runId, setRunId] = useState(0)

  useEffect(() => {
    if (status !== 'playing') return
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let frame = 0
    let animation = 0
    let lastTime = 0
    const game = gameRef.current

    const draw = (now: number) => {
      const dt = Math.min((now - (lastTime || now)) / 16.67, 2)
      lastTime = now
      ctx.clearRect(0, 0, WIDTH, HEIGHT)
      ctx.fillStyle = '#050b1c'
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      for (let i = 0; i < 65; i++) {
        const x = (i * 137) % WIDTH
        const y = (i * 71 + Math.floor(now / 45) * (i % 3 + 1)) % HEIGHT
        ctx.fillStyle = i % 4 === 0 ? '#67e8f9' : '#64748b'
        ctx.fillRect(x, y, 2, 2)
      }

      const movingLeft = game.keys.has('ArrowLeft') || game.touch === -1
      const movingRight = game.keys.has('ArrowRight') || game.touch === 1
      if (movingLeft) game.shipX -= 5 * dt
      if (movingRight) game.shipX += 5 * dt
      game.shipX = Math.max(25, Math.min(WIDTH - 25, game.shipX))
      if (game.keys.has(' ') && now - game.lastShot > 280) {
        game.shots.push({ x: game.shipX, y: HEIGHT - 58, fromPlayer: true })
        game.lastShot = now
      }

      const alive = game.aliens.filter((alien) => alien.alive)
      if (alive.length === 0) {
        game.wave += 1
        const next = makeWave(game.wave)
        game.aliens = next.aliens
        game.direction = 1
        setWave(game.wave)
      }

      const speed = (0.65 + game.wave * 0.16) * dt
      let edge = false
      for (const alien of game.aliens) {
        if (!alien.alive) continue
        alien.x += game.direction * speed
        if (alien.x > WIDTH - 28 || alien.x < 28) edge = true
      }
      if (edge) {
        game.direction *= -1
        for (const alien of game.aliens) if (alien.alive) alien.y += 16
      }
      if (now - game.lastEnemyShot > Math.max(420, 1150 - game.wave * 70) && alive.length) {
        const shooter = alive[Math.floor(Math.random() * alive.length)]
        game.shots.push({ x: shooter.x, y: shooter.y + 15, fromPlayer: false })
        game.lastEnemyShot = now
      }

      game.shots = game.shots.filter((shot) => {
        shot.y += shot.fromPlayer ? -8 * dt : 3.3 * dt
        if (shot.fromPlayer) {
          const target = game.aliens.find((alien) => alien.alive && Math.abs(alien.x - shot.x) < 20 && Math.abs(alien.y - shot.y) < 18)
          if (target) {
            target.alive = false
            game.score += 10
            setScore(game.score)
            if (game.score > Number(localStorage.getItem('spaceInvadersBest') || 0)) {
              localStorage.setItem('spaceInvadersBest', String(game.score))
              setBest(game.score)
            }
            return false
          }
        } else if (Math.abs(shot.x - game.shipX) < 23 && shot.y > HEIGHT - 67) {
          game.lives -= 1
          setLives(game.lives)
          return false
        }
        return shot.y > -10 && shot.y < HEIGHT + 10
      })

      for (const alien of game.aliens) {
        if (!alien.alive) continue
        ctx.fillStyle = '#a3e635'
        ctx.fillRect(alien.x - 14, alien.y - 9, 28, 18)
        ctx.fillRect(alien.x - 19, alien.y - 3, 7, 10)
        ctx.fillRect(alien.x + 12, alien.y - 3, 7, 10)
        ctx.fillRect(alien.x - 9, alien.y + 7, 5, 6)
        ctx.fillRect(alien.x + 5, alien.y + 7, 5, 6)
        ctx.fillStyle = '#14210a'
        ctx.fillRect(alien.x - 8, alien.y - 3, 4, 4)
        ctx.fillRect(alien.x + 4, alien.y - 3, 4, 4)
        if (alien.y > HEIGHT - 90) game.lives = 0
      }
      ctx.fillStyle = '#38bdf8'
      ctx.beginPath()
      ctx.moveTo(game.shipX, HEIGHT - 72)
      ctx.lineTo(game.shipX - 22, HEIGHT - 38)
      ctx.lineTo(game.shipX + 22, HEIGHT - 38)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = '#e0f2fe'
      ctx.fillRect(game.shipX - 4, HEIGHT - 58, 8, 12)
      for (const shot of game.shots) {
        ctx.fillStyle = shot.fromPlayer ? '#fef08a' : '#fb7185'
        ctx.fillRect(shot.x - 2, shot.y - 7, 4, 14)
      }
      ctx.fillStyle = '#475569'
      ctx.fillRect(0, HEIGHT - 22, WIDTH, 2)

      if (game.lives <= 0) {
        setLives(0)
        setStatus('over')
        return
      }
      frame++
      animation = window.requestAnimationFrame(draw)
    }
    animation = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(animation)
  }, [status, runId])

  function startGame() {
    gameRef.current = makeWave(1)
    setScore(0); setLives(3); setWave(1); setStatus('playing'); setRunId((value) => value + 1)
  }
  function setKey(key: string, pressed: boolean) {
    if (status !== 'playing') return
    if (key === 'ArrowLeft' || key === 'ArrowRight' || key === ' ') {
      if (pressed) gameRef.current.keys.add(key)
      else gameRef.current.keys.delete(key)
    }
  }

  return (
    <section className="space-invaders" aria-label="Space Invaders reward game">
      <div className="space-game-heading">
        <div><span className="space-kicker">TASKS COMPLETE · REWARD UNLOCKED</span><h3>SPACE INVADERS</h3></div>
        <div className="space-stats"><span> SCORE <b>{score}</b></span><span> BEST <b>{best}</b></span><span> LIVES <b>{'♥'.repeat(lives)}</b></span><span> WAVE <b>{wave}</b></span></div>
      </div>
      <div className="space-screen">
        <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} tabIndex={0} aria-label="Space Invaders game area. Use left and right arrow keys to move and spacebar to shoot."
          onKeyDown={(event) => { if (['ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault(); setKey(event.key, true) }}
          onKeyUp={(event) => setKey(event.key, false)}
          onBlur={() => { gameRef.current.keys.clear(); gameRef.current.touch = 0 }}
        />
        {status !== 'playing' && <div className="space-overlay">
          <strong>{status === 'over' ? 'GAME OVER' : status === 'paused' ? 'PAUSED' : 'READY PLAYER ONE?'}</strong>
          <span>{status === 'over' ? 'Your daily mission is complete. Try another run!' : 'Defend Earth from the incoming alien fleet.'}</span>
          <button onClick={startGame}>{status === 'over' ? 'Play Again' : 'Start Game'}</button>
        </div>}
      </div>
      <div className="space-controls">
        <div className="space-movement">
          <button aria-label="Move left" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); gameRef.current.touch = -1 }} onPointerUp={() => gameRef.current.touch = 0} onPointerCancel={() => gameRef.current.touch = 0}>◀</button>
          <button aria-label="Move right" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); gameRef.current.touch = 1 }} onPointerUp={() => gameRef.current.touch = 0} onPointerCancel={() => gameRef.current.touch = 0}>▶</button>
          <button className="space-fire" onPointerDown={() => gameRef.current.keys.add(' ')} onPointerUp={() => gameRef.current.keys.delete(' ')} onPointerLeave={() => gameRef.current.keys.delete(' ')}>FIRE</button>
        </div>
        <div className="space-actions">
          {status === 'playing' ? <button onClick={() => setStatus('paused')}>Pause</button> : status === 'paused' ? <button onClick={() => setStatus('playing')}>Resume</button> : null}
          <button onClick={startGame}>Restart</button>
        </div>
      </div>
      <p className="space-instructions">Keyboard: ← / → move · Spacebar shoot. On mobile, hold the arrow buttons and tap FIRE.</p>
    </section>
  )
}
