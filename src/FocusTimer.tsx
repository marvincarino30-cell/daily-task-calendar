import { useEffect, useState } from 'react'

function FocusTimer() {
  const [minutes, setMinutes] = useState(25)
  const [secondsLeft, setSecondsLeft] = useState(25 * 60)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const interval = window.setInterval(() => {
      setSecondsLeft((remaining) => {
        if (remaining <= 1) {
          window.clearInterval(interval)
          setRunning(false)
          return 0
        }
        return remaining - 1
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [running])

  function reset() {
    setRunning(false)
    setSecondsLeft(minutes * 60)
  }

  const display = String(Math.floor(secondsLeft / 60)).padStart(2, '0') + ':' + String(secondsLeft % 60).padStart(2, '0')
  return <div className="focus-timer">
    <label htmlFor="focus-duration">Session length</label>
    <select id="focus-duration" value={minutes} disabled={running} onChange={(event) => { const value = Number(event.target.value); setMinutes(value); setSecondsLeft(value * 60) }}>
      <option value={15}>15 minutes</option><option value={25}>25 minutes</option><option value={30}>30 minutes</option><option value={45}>45 minutes</option><option value={60}>60 minutes</option>
    </select>
    <div className="timer-display" role="timer">{display}</div>
    <p className="timer-status" role="status">{secondsLeft === 0 ? 'Session complete. Great work!' : running ? 'Stay focused. You’ve got this.' : 'Ready when you are.'}</p>
    <div className="timer-actions">
      <button onClick={() => { if (secondsLeft === 0) setSecondsLeft(minutes * 60); setRunning(true) }} disabled={running || secondsLeft === 0}>Start</button>
      <button className="secondary-button" onClick={() => setRunning(false)} disabled={!running}>Pause</button>
      <button className="secondary-button" onClick={reset}>Reset</button>
      {secondsLeft === 0 && <button className="secondary-button" onClick={() => { setSecondsLeft(minutes * 60); setRunning(false) }}>New Session</button>}
    </div>
  </div>
}

export default FocusTimer
