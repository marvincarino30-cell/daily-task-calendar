import { useCallback, useEffect, useState } from 'react'
import './GameHub.css'

const games = ['Snake Game', '2048 Puzzle', 'Tetris', 'Minesweeper', 'Tic-Tac-Toe', 'Memory Matching', 'Brick Breaker', 'Sudoku', 'Pac-Man', 'Boxing']
const icons = ['🐍', '🔢', '🧱', '💣', '⭕', '🧠', '🧱', '🔢', '👾', '🥊']
const blank4 = () => Array(16).fill(0)

function Snake() {
  const [snake, setSnake] = useState([34, 33, 32])
  const [food, setFood] = useState(85)
  const [dir, setDir] = useState(1)
  const [score, setScore] = useState(0)
  const [running, setRunning] = useState(false)
  const [dead, setDead] = useState(false)
  const reset = () => { setSnake([34,33,32]); setFood(85); setDir(1); setScore(0); setDead(false); setRunning(true) }
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const map: Record<string, number> = { ArrowUp:-20, ArrowDown:20, ArrowLeft:-1, ArrowRight:1 }
      const next = map[e.key]
      if (next && next !== -dir) { e.preventDefault(); setDir(next) }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [dir])
  useEffect(() => {
    if (!running || dead) return
    const timer = window.setInterval(() => {
      setSnake(old => {
        const head = old[0], next = head + dir
        if (next < 0 || next >= 400 || (dir === 1 && head % 20 === 19) || (dir === -1 && head % 20 === 0) || old.includes(next)) { setDead(true); setRunning(false); return old }
        const ate = next === food
        const body = [next, ...old.slice(0, ate ? old.length : -1)]
        if (ate) { setScore(s => s + 10); setFood(() => { let n = Math.floor(Math.random()*400); while (body.includes(n)) n = Math.floor(Math.random()*400); return n }) }
        return body
      })
    }, 125)
    return () => window.clearInterval(timer)
  }, [running, dead, dir, food])
  return <div className="gh-game"><p>Score: <b>{score}</b> · Use arrow keys to steer.</p><div className="snake-board">{Array.from({length:400},(_,i)=><i key={i} className={snake.includes(i) ? (i===snake[0]?'snake-head':'snake-body') : i===food?'snake-food':''}/>)}</div>{!running && <button onClick={reset}>{dead?'Play again':'Start game'}</button>}</div>
}

function Puzzle2048() {
  const spawn = (board:number[]) => { const empty=board.map((v,i)=>v===0?i:-1).filter(i=>i>=0); if(!empty.length)return board; const copy=[...board]; copy[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4; return copy }
  const [board,setBoard]=useState(()=>spawn(spawn(blank4())))
  const move = useCallback((direction:string) => {
    setBoard(old => {
      const next=[...old]
      for(let line=0;line<4;line++){
        const ids=Array.from({length:4},(_,i)=> direction==='left'?line*4+i:direction==='right'?line*4+3-i:direction==='up'?i*4+line:(3-i)*4+line)
        const vals=ids.map(i=>old[i]).filter(Boolean) as number[]
        for(let i=0;i<vals.length-1;i++) if(vals[i]===vals[i+1]){vals[i]*=2;vals.splice(i+1,1)}
        while(vals.length<4) vals.push(0)
        ids.forEach((id,i)=>next[id]=vals[i])
      }
      return next.some((v,i)=>v!==old[i])?spawn(next):old
    })
  },[])
  useEffect(()=>{const key=(e:KeyboardEvent)=>{const d:Record<string,string>={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'};if(d[e.key]){e.preventDefault();move(d[e.key])}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[move])
  return <div className="gh-game"><p>Combine matching numbers to reach 2048. Use arrow keys.</p><div className="p2048-board">{board.map((v,i)=><div key={i} className={'tile tile-'+v}>{v||''}</div>)}</div><div className="gh-controls">{['left','up','down','right'].map(d=><button key={d} onClick={()=>move(d)}>{d}</button>)}<button onClick={()=>setBoard(spawn(spawn(blank4())))}>New game</button></div></div>
}

function Tetris() {
  const [board,setBoard]=useState<number[]>(Array(200).fill(0)); const [piece,setPiece]=useState({x:4,y:0,rot:0}); const [score,setScore]=useState(0)
  const cells=[[0,1,2,3],[0,10,20,30],[0,1,10,11],[1,10,11,12],[0,10,20,21]][piece.rot%5]
  const drop=useCallback(()=>setPiece(p=>{const shape=[[0,1,2,3],[0,10,20,30],[0,1,10,11],[1,10,11,12],[0,10,20,21]][p.rot%5];const y=p.y+1;if(shape.some(n=>y*10+p.x+n>=200||board[y*10+p.x+n])){setBoard(b=>{const copy=[...b];shape.forEach(n=>{const at=p.y*10+p.x+n;if(at>=0&&at<200)copy[at]=1});return copy});setScore(s=>s+10);return {x:4,y:0,rot:(p.rot+1)%5}}return {...p,y}}),[board])
  useEffect(()=>{const t=window.setInterval(drop,650);return()=>window.clearInterval(t)},[drop])
  useEffect(()=>{const key=(e:KeyboardEvent)=>{if(e.key==='ArrowLeft')setPiece(p=>({...p,x:Math.max(0,p.x-1)}));if(e.key==='ArrowRight')setPiece(p=>({...p,x:Math.min(6,p.x+1)}));if(e.key==='ArrowUp')setPiece(p=>({...p,rot:p.rot+1}))};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)},[])
  const shown=[...board];cells.forEach(n=>{const at=piece.y*10+piece.x+n;if(at>=0&&at<200)shown[at]=2})
  return <div className="gh-game"><p>Score: {score} · ← → move, ↑ rotate. Pieces fall automatically.</p><div className="tetris-board">{shown.map((v,i)=><i key={i} className={v?'filled':''}/>)}</div><button onClick={()=>{setBoard(Array(200).fill(0));setPiece({x:4,y:0,rot:0});setScore(0)}}>Restart</button></div>
}

function Minesweeper() {
  const [seed,setSeed]=useState(()=>Array.from({length:64},(_,i)=>i).sort(()=>Math.random()-.5).slice(0,10)); const [open,setOpen]=useState<number[]>([]); const [flags,setFlags]=useState<number[]>([]); const [lost,setLost]=useState(false)
  const count=(i:number)=>[i-9,i-8,i-7,i-1,i+1,i+7,i+8,i+9].filter(n=>n>=0&&n<64&&Math.abs(n%8-i%8)<=1&&seed.includes(n)).length
  return <div className="gh-game"><p>Find the 10 hidden mines. Right-click to flag a cell.</p><div className="mine-board">{Array.from({length:64},(_,i)=><button key={i} className={open.includes(i)?'revealed':''} onContextMenu={e=>{e.preventDefault();setFlags(f=>f.includes(i)?f.filter(n=>n!==i):[...f,i])}} onClick={()=>{if(flags.includes(i)||lost)return;setOpen(o=>[...o,i]);if(seed.includes(i))setLost(true)}}>{open.includes(i)?(seed.includes(i)?'💥':count(i)||''):flags.includes(i)?'🚩':''}</button>)}</div>{lost&&<p className="gh-loss">Mine hit! Start a new board.</p>}<button onClick={()=>{setSeed(Array.from({length:64},(_,i)=>i).sort(()=>Math.random()-.5).slice(0,10));setOpen([]);setFlags([]);setLost(false)}}>New game</button></div>
}

function TicTacToe() {
  const [cells,setCells]=useState<string[]>(Array(9).fill('')); const [turn,setTurn]=useState('X')
  const winner=([ [0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6] ]).map(line=>line.map(i=>cells[i]).join('')).find(v=>v==='XXX'||v==='OOO')
  return <div className="gh-game"><p>{winner?winner[0]+' wins!':cells.every(Boolean)?'Draw game':turn+"'s turn"}</p><div className="ttt-board">{cells.map((v,i)=><button key={i} onClick={()=>{if(v||winner)return;setCells(c=>c.map((x,n)=>n===i?turn:x));setTurn(t=>t==='X'?'O':'X')}}>{v}</button>)}</div><button onClick={()=>{setCells(Array(9).fill(''));setTurn('X')}}>New game</button></div>
}

function Memory() {
  const [deck,setDeck]=useState(()=>['🍎','🍋','🍇','🍒','🥝','🍉','🍎','🍋','🍇','🍒','🥝','🍉'].sort(()=>Math.random()-.5)); const [flips,setFlips]=useState<number[]>([]); const [matched,setMatched]=useState<number[]>([])
  useEffect(()=>{if(flips.length===2){const t=window.setTimeout(()=>{if(deck[flips[0]]===deck[flips[1]])setMatched(m=>[...m,...flips]);setFlips([])},650);return()=>window.clearTimeout(t)}},[flips,deck])
  return <div className="gh-game"><p>Find all matching pairs. Matched: {matched.length/2}/6</p><div className="memory-board">{deck.map((v,i)=><button key={i} onClick={()=>{if(flips.length<2&&!flips.includes(i)&&!matched.includes(i))setFlips(f=>[...f,i])}}>{flips.includes(i)||matched.includes(i)?v:'?'}</button>)}</div><button onClick={()=>{setDeck(d=>[...d].sort(()=>Math.random()-.5));setFlips([]);setMatched([])}}>New game</button></div>
}

function BrickBreaker() {
  const [paddle,setPaddle]=useState(4); const [ball,setBall]=useState(4); const [bricks,setBricks]=useState(Array(20).fill(true)); const [score,setScore]=useState(0)
  useEffect(()=>{const t=window.setInterval(()=>{setBall(b=>{const target=Math.min(19,Math.max(0,b+(Math.random()>.5?1:-1)*2));if(bricks[target]){setBricks(a=>a.map((v,i)=>i===target?false:v));setScore(s=>s+10)}return target})},700);return()=>window.clearInterval(t)},[paddle,bricks])
  return <div className="gh-game"><p>Score: {score} · Move the paddle to catch the bouncing ball.</p><div className="brick-board">{bricks.map((b,i)=><i key={i} className={b?'brick':''}/>)}<span className="brick-ball" style={{left:(ball*10)+'%'}}/><span className="brick-paddle" style={{left:(paddle*10)+'%'}}/></div><div className="gh-controls"><button onClick={()=>setPaddle(p=>Math.max(0,p-1))}>◀</button><button onClick={()=>setPaddle(p=>Math.min(9,p+1))}>▶</button><button onClick={()=>{setBricks(Array(20).fill(true));setScore(0);setBall(4)}}>Restart</button></div></div>
}

function Sudoku() {
  const puzzle=[1,0,0,4,0,4,1,0,0,1,4,0,4,0,0,1]; const [values,setValues]=useState(puzzle); const solution=[1,2,3,4,3,4,1,2,2,1,4,3,4,3,2,1]
  return <div className="gh-game"><p>Complete the 4×4 mini Sudoku. Each row, column, and 2×2 box uses 1–4 once.</p><div className="sudoku-board">{values.map((v,i)=><select key={i} value={v} disabled={puzzle[i]!==0} onChange={e=>setValues(a=>a.map((n,j)=>j===i?Number(e.target.value):n))}><option value={0}>·</option>{[1,2,3,4].map(n=><option key={n}>{n}</option>)}</select>)}</div><p>{values.every((v,i)=>v===solution[i])?'Puzzle solved!':''}</p><button onClick={()=>setValues(puzzle)}>Reset</button></div>
}

function Pacman() {
  const [pos,setPos]=useState(12); const [dots,setDots]=useState(()=>Array.from({length:25},(_,i)=>i).filter(i=>i!==12))
  const move=(d:string)=>setPos(p=>{const n=d==='←'?Math.max(0,p-1):d==='→'?Math.min(24,p+1):d==='↑'?Math.max(0,p-5):Math.min(24,p+5);setDots(a=>a.filter(x=>x!==n));return n})
  useEffect(()=>{const key=(e:KeyboardEvent)=>{const d:Record<string,string>={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'};if(d[e.key]){e.preventDefault();move(d[e.key])}};window.addEventListener('keydown',key);return()=>window.removeEventListener('keydown',key)})
  return <div className="gh-game"><p>Collect the dots with arrow keys or buttons. Dots left: {dots.length}</p><div className="pac-board">{Array.from({length:25},(_,i)=><i key={i} className={i===pos?'pac-player':dots.includes(i)?'pac-dot':''}>{i===pos?'🟡':dots.includes(i)?'·':''}</i>)}</div><div className="gh-controls"><button onClick={()=>move('↑')}>↑</button><button onClick={()=>move('←')}>←</button><button onClick={()=>move('↓')}>↓</button><button onClick={()=>move('→')}>→</button><button onClick={()=>{setPos(12);setDots(Array.from({length:25},(_,i)=>i).filter(i=>i!==12))}}>Restart</button></div></div>
}

function Boxing() {
  const [player,setPlayer]=useState(100); const [opponent,setOpponent]=useState(100); const [message,setMessage]=useState('Choose your move!'); const [guard,setGuard]=useState(false)
  const action=(kind:string)=>{if(player<=0||opponent<=0)return;if(kind==='block'){setGuard(true);setMessage('Guard up!');return}setOpponent(h=>Math.max(0,h-(kind==='jab'?7:14)));setGuard(false);const hit=Math.random()>.35?(guard?3:Math.floor(Math.random()*9+5)):0;setPlayer(h=>Math.max(0,h-hit));setMessage(hit?'You landed a '+kind+'. Opponent countered for '+hit+'!':'Clean '+kind+'! No counter.')}
  return <div className="gh-game"><p>{message}</p><div className="boxing-bars"><label>You <progress max="100" value={player}/>{player}%</label><label>Opponent <progress max="100" value={opponent}/>{opponent}%</label></div><div className="boxing-figures"><span>🥊</span><span>🥊</span></div><div className="gh-controls"><button onClick={()=>action('jab')}>Jab</button><button onClick={()=>action('hook')}>Hook</button><button onClick={()=>action('block')}>Block</button><button onClick={()=>{setPlayer(100);setOpponent(100);setMessage('Choose your move!')}}>New round</button></div><p>{opponent===0?'You win the round!':player===0?'Opponent wins the round.':''}</p></div>
}

export default function GameHub() {
  const [selected,setSelected]=useState('')
  return <section className="game-hub card" aria-label="Games corner">
    <div className="game-hub-header"><div><p className="game-hub-kicker">TAKE A BREAK</p><h2>Games Corner</h2><p className="section-description">Choose a game whenever you like. Games are always available—your task progress does not unlock or hide them.</p></div><label>Choose a game<select value={selected} onChange={e=>setSelected(e.target.value)}><option value="">Select a game</option>{games.map(g=><option key={g} value={g}>{g}</option>)}</select></label></div>
    {!selected ? <div className="game-choice-grid">{games.map((g,i)=><button key={g} className="game-choice" onClick={()=>setSelected(g)}><span>{icons[i]}</span><strong>{g}</strong><small>Play now →</small></button>)}</div> : <div className="game-stage"><div className="game-stage-heading"><h3>{icons[games.indexOf(selected)]} {selected}</h3><button className="game-back" onClick={()=>setSelected('')}>← All games</button></div>
      {selected==='Snake Game'&&<Snake/>}{selected==='2048 Puzzle'&&<Puzzle2048/>}{selected==='Tetris'&&<Tetris/>}{selected==='Minesweeper'&&<Minesweeper/>}{selected==='Tic-Tac-Toe'&&<TicTacToe/>}{selected==='Memory Matching'&&<Memory/>}{selected==='Brick Breaker'&&<BrickBreaker/>}{selected==='Sudoku'&&<Sudoku/>}{selected==='Pac-Man'&&<Pacman/>}{selected==='Boxing'&&<Boxing/>}
    </div>}
  </section>
}
