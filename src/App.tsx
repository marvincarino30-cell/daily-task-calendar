
import { useEffect, useRef, useState } from 'react'
import Calendar from 'react-calendar'
import SpaceInvaders from './SpaceInvaders'
import FocusTimer from './FocusTimer'
import './FocusTimer.css'
import 'react-calendar/dist/Calendar.css'
import './App.css'

type Task = {
  id: number
  text: string
  completed: boolean
  priority?: 'High' | 'Medium' | 'Low'
}

type QuickNote = { id: number; text: string }

type CalendarEvent = {
  id: number
  date: string
  title: string
}

function getDateKey(date: Date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

type Holiday = {
  date: string
  name: string
  category: string
}

const philippinesHolidays: Holiday[] = [
  { date: '2027-01-01', name: "New Year's Day", category: 'Regular holiday' },
  { date: '2027-02-06', name: 'Chinese New Year', category: 'Special non-working day' },
  { date: '2027-02-25', name: 'EDSA People Power Revolution Anniversary', category: 'Special working day' },
  { date: '2027-03-25', name: 'Maundy Thursday', category: 'Regular holiday' },
  { date: '2027-03-26', name: 'Good Friday', category: 'Regular holiday' },
  { date: '2027-03-27', name: 'Black Saturday', category: 'Special non-working day' },
  { date: '2027-04-09', name: 'Araw ng Kagitingan', category: 'Regular holiday' },
  { date: '2027-05-01', name: 'Labor Day', category: 'Regular holiday' },
  { date: '2027-06-12', name: 'Independence Day', category: 'Regular holiday' },
  { date: '2027-08-21', name: 'Ninoy Aquino Day', category: 'Special non-working day' },
  { date: '2027-08-30', name: 'National Heroes Day', category: 'Regular holiday' },
  { date: '2027-11-01', name: "All Saints' Day", category: 'Special non-working day' },
  { date: '2027-11-02', name: "All Souls' Day", category: 'Special non-working day' },
  { date: '2027-11-30', name: 'Bonifacio Day', category: 'Regular holiday' },
  { date: '2027-12-08', name: 'Feast of the Immaculate Conception of Mary', category: 'Special non-working day' },
  { date: '2027-12-24', name: 'Christmas Eve', category: 'Special non-working day' },
  { date: '2027-12-25', name: 'Christmas Day', category: 'Regular holiday' },
  { date: '2027-12-30', name: 'Rizal Day', category: 'Regular holiday' },
  { date: '2027-12-31', name: 'Last Day of the Year', category: 'Special non-working day' },
]

const unitedStatesHolidays: Holiday[] = [
  { date: '2027-01-01', name: "New Year's Day", category: 'Federal holiday' },
  { date: '2027-01-18', name: 'Birthday of Martin Luther King, Jr.', category: 'Federal holiday' },
  { date: '2027-02-15', name: "Washington's Birthday (Presidents Day)", category: 'Federal holiday' },
  { date: '2027-05-31', name: 'Memorial Day', category: 'Federal holiday' },
  { date: '2027-06-18', name: 'Juneteenth National Independence Day (observed)', category: 'Federal holiday' },
  { date: '2027-07-05', name: 'Independence Day (observed)', category: 'Federal holiday' },
  { date: '2027-09-06', name: 'Labor Day', category: 'Federal holiday' },
  { date: '2027-10-11', name: 'Columbus Day', category: 'Federal holiday' },
  { date: '2027-11-11', name: 'Veterans Day', category: 'Federal holiday' },
  { date: '2027-11-25', name: 'Thanksgiving Day', category: 'Federal holiday' },
  { date: '2027-12-24', name: 'Christmas Day (observed)', category: 'Federal holiday' },
]

function formatHolidayDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => {
    return JSON.parse(localStorage.getItem('dailyTasks') || '[]')
  })

  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    return JSON.parse(localStorage.getItem('calendarEvents') || '[]')
  })

  const [newTask, setNewTask] = useState('')
  const [newTaskPriority, setNewTaskPriority] = useState<'High' | 'Medium' | 'Low'>('Medium')
  const [notes, setNotes] = useState<QuickNote[]>(() => JSON.parse(localStorage.getItem('quickNotes') || '[]'))
  const [newNote, setNewNote] = useState('')
  const [editingNoteId, setEditingNoteId] = useState<number | null>(null)
  const [editingNoteText, setEditingNoteText] = useState('')
  const [newEvent, setNewEvent] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [currentTime, setCurrentTime] = useState(new Date())
  const [worldClockLocation, setWorldClockLocation] = useState<'manila' | 'cincinnati'>(() => {
    const saved = localStorage.getItem('worldClockLocation')
    return saved === 'cincinnati' ? 'cincinnati' : 'manila'
  })
  const [alarmTime, setAlarmTime] = useState(() => localStorage.getItem('dailyAlarmTime') || '07:00')
  const [alarmEnabled, setAlarmEnabled] = useState(() => localStorage.getItem('dailyAlarmEnabled') === 'true')
  const [alarmRinging, setAlarmRinging] = useState(false)
  const [photoOfDay, setPhotoOfDay] = useState(() => localStorage.getItem('photoOfDay') || '')
  const photoInputRef = useRef<HTMLInputElement>(null)
  const audioContextRef = useRef<AudioContext | null>(null)
  const soundIntervalRef = useRef<number | null>(null)
  const lastAlarmKeyRef = useRef('')

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const date = getDateKey(selectedDate)

  useEffect(() => {
    localStorage.setItem('dailyAlarmTime', alarmTime)
  }, [alarmTime])

  useEffect(() => {
    localStorage.setItem('dailyAlarmEnabled', String(alarmEnabled))
  }, [alarmEnabled])

  function playAlarmTone() {
    const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return
    const context = audioContextRef.current || new AudioContextClass()
    audioContextRef.current = context
    if (context.state === 'suspended') void context.resume()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = 880
    gain.gain.setValueAtTime(0.0001, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.22, context.currentTime + 0.03)
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 0.42)
    oscillator.connect(gain)
    gain.connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.45)
  }

  function stopAlarm() {
    setAlarmRinging(false)
    if (soundIntervalRef.current !== null) {
      window.clearInterval(soundIntervalRef.current)
      soundIntervalRef.current = null
    }
  }

  function startAlarm() {
    setAlarmRinging(true)
    playAlarmTone()
    if (soundIntervalRef.current !== null) window.clearInterval(soundIntervalRef.current)
    soundIntervalRef.current = window.setInterval(playAlarmTone, 900)
  }

  useEffect(() => {
    const checkAlarm = () => {
      if (!alarmEnabled || alarmRinging) return
      const now = new Date()
      const today = getDateKey(now)
      const currentHourMinute = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
      const alarmKey = `${today}-${alarmTime}`
      if (currentHourMinute === alarmTime && lastAlarmKeyRef.current !== alarmKey) {
        lastAlarmKeyRef.current = alarmKey
        startAlarm()
      }
    }
    checkAlarm()
    const timer = window.setInterval(checkAlarm, 1000)
    return () => window.clearInterval(timer)
  }, [alarmEnabled, alarmRinging, alarmTime])

  useEffect(() => () => {
    if (soundIntervalRef.current !== null) window.clearInterval(soundIntervalRef.current)
    if (audioContextRef.current) void audioContextRef.current.close()
  }, [])

  async function handlePhotoUpload(file?: File) {
    if (!file || !file.type.startsWith('image/')) return
    try {
      const bitmap = await createImageBitmap(file)
      const scale = Math.min(1, 1200 / bitmap.width, 900 / bitmap.height)
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(bitmap.width * scale)
      canvas.height = Math.round(bitmap.height * scale)
      const context = canvas.getContext('2d')
      if (!context) return
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
      bitmap.close()
      const resizedPhoto = canvas.toDataURL('image/jpeg', 0.78)
      localStorage.setItem('photoOfDay', resizedPhoto)
      setPhotoOfDay(resizedPhoto)
    } catch {
      window.alert('This image could not be loaded. Please choose another image.')
    }
  }

  useEffect(() => {
    localStorage.setItem('dailyTasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('calendarEvents', JSON.stringify(events))
  }, [events])

  useEffect(() => {
    localStorage.setItem('quickNotes', JSON.stringify(notes))
  }, [notes])

  function addTask() {
    if (!newTask.trim()) return

    setTasks([
      ...tasks,
      {
        id: Date.now(),
        text: newTask.trim(),
        completed: false,
        priority: newTaskPriority,
      },
    ])

    setNewTask('')
    setNewTaskPriority('Medium')
  }

  function addEvent() {
    if (!newEvent.trim()) return

    setEvents([
      ...events,
      {
        id: Date.now(),
        date,
        title: newEvent.trim(),
      },
    ])

    setNewEvent('')
  }

  const selectedEvents = events.filter((event) => event.date === date)
  const completedTasks = tasks.filter((task) => task.completed).length
  const pendingTasks = tasks.length - completedTasks
  const completionRate = tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0
  const upcomingHoliday = [...philippinesHolidays.map((holiday) => ({ ...holiday, country: 'Philippines' })), ...unitedStatesHolidays.map((holiday) => ({ ...holiday, country: 'United States' }))].filter((holiday) => new Date(holiday.date + 'T00:00:00').getTime() >= new Date(new Date().toDateString()).getTime()).sort((x, y) => x.date.localeCompare(y.date))[0]
  const daysUntilHoliday = upcomingHoliday ? Math.ceil((new Date(upcomingHoliday.date + 'T00:00:00').getTime() - new Date(new Date().toDateString()).getTime()) / 86400000) : null
  function addNote() {
    if (!newNote.trim()) return
    setNotes([...notes, { id: Date.now(), text: newNote.trim() }])
    setNewNote('')
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-copy">
          <h1>Marvin Cariño Schedule</h1>
          <p>Manage your daily tasks and schedule.</p>
        </div>
        <section className="photo-card" aria-label="Photo of the Day">
          <h2>Photo of the Day</h2>
          {photoOfDay ? (
            <img className="photo-preview" src={photoOfDay} alt="Your selected photo of the day" />
          ) : (
            <div className="photo-placeholder">Choose a photo to display here.</div>
          )}
          <input
            ref={photoInputRef}
            className="visually-hidden"
            type="file"
            accept="image/*"
            onChange={(event) => {
              void handlePhotoUpload(event.target.files?.[0])
              event.currentTarget.value = ''
            }}
          />
          <button className="photo-button" onClick={() => photoInputRef.current?.click()}>
            {photoOfDay ? 'Change Photo' : 'Upload Photo'}
          </button>
        </section>
      </header>

      <section className="clock-grid" aria-label="World clock">
        <div className="clock-card world-clock-card">
          <div className="world-clock-topline">
            <p className="clock-location">WORLD CLOCK</p>
            <label className="world-clock-selector">
              <span className="visually-hidden">Select world clock location</span>
              <select
                aria-label="Select world clock location"
                value={worldClockLocation}
                onChange={(event) => {
                  const location = event.target.value as 'manila' | 'cincinnati'
                  setWorldClockLocation(location)
                  localStorage.setItem('worldClockLocation', location)
                }}
              >
                <option value="manila">Manila, Philippines</option>
                <option value="cincinnati">Cincinnati, Ohio, USA</option>
              </select>
            </label>
          </div>
          <p className="clock-location">{worldClockLocation === 'manila' ? 'Philippines' : 'United States'}</p>
          <h2>{worldClockLocation === 'manila' ? 'Manila' : 'Cincinnati, Ohio'}</h2>
          <p className="clock-time">
            {new Intl.DateTimeFormat(worldClockLocation === 'manila' ? 'en-PH' : 'en-US', {
              timeZone: worldClockLocation === 'manila' ? 'Asia/Manila' : 'America/New_York',
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
              hour12: true,
            }).format(currentTime)}
          </p>
          <p className="clock-date">
            {new Intl.DateTimeFormat(worldClockLocation === 'manila' ? 'en-PH' : 'en-US', {
              timeZone: worldClockLocation === 'manila' ? 'Asia/Manila' : 'America/New_York',
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            }).format(currentTime)}
          </p>
        </div>
      </section>

<section className="productivity-overview" aria-label="Productivity overview">
        <div className="overview-heading"><div><span className="section-eyebrow">YOUR DAY AT A GLANCE</span><h2>Productivity Overview</h2></div><span className="completion-pill">{completionRate}% complete</span></div>
        <div className="overview-stats"><div><strong>{tasks.length}</strong><span>Total tasks</span></div><div><strong>{completedTasks}</strong><span>Completed</span></div><div><strong>{pendingTasks}</strong><span>Pending</span></div><div><strong>{events.length}</strong><span>Calendar events</span></div></div>
        <div className="progress-track" role="progressbar" aria-label="Daily task completion" aria-valuenow={completionRate} aria-valuemin={0} aria-valuemax={100}><span style={{ width: completionRate + "%" }} /></div>
      </section>

      <main className="dashboard">
        <section className="card alarm-card">
          <h2>Alarm Clock</h2>
          <label className="alarm-time-label" htmlFor="alarm-time">Set alarm time</label>
          <input
            id="alarm-time"
            className="alarm-time-input"
            type="time"
            value={alarmTime}
            onChange={(event) => setAlarmTime(event.target.value)}
          />
          <div className="alarm-controls">
            <button onClick={() => {
              if (!alarmEnabled) {
                const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
                if (AudioContextClass) {
                  audioContextRef.current = audioContextRef.current || new AudioContextClass()
                  if (audioContextRef.current.state === 'suspended') void audioContextRef.current.resume()
                }
              }
              setAlarmEnabled(!alarmEnabled)
              if (alarmEnabled) stopAlarm()
            }}>
              {alarmEnabled ? 'Turn Alarm Off' : 'Turn Alarm On'}
            </button>
            {alarmRinging && <button className="dismiss-alarm" onClick={stopAlarm}>Stop Alarm</button>}
          </div>
          <p className="alarm-status" role="status">
            {alarmRinging ? 'Alarm is ringing! Dismiss to stop the sound.' : alarmEnabled ? `Alarm is on for ${alarmTime}.` : 'Alarm is off.'}
          </p>
          <p className="alarm-help">Uses your device's local time. Keep this website open and your device awake for the alarm to sound.</p>
        </section>

        <section className="card">
          <h2>My Daily Tasks</h2>

          <div className="input-row task-entry-row">
            <input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
              placeholder="Enter a task..."
            />
            <select aria-label="Task priority" value={newTaskPriority} onChange={(event) => setNewTaskPriority(event.target.value as "High" | "Medium" | "Low")}><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select>
            <button onClick={addTask}>Add Task</button>
          </div>

          {tasks.length === 0 ? (
            <p className="empty">No tasks yet. Add your first task!</p>
          ) : (
            <ul className="task-list">
              {tasks.map((task) => (
                <li key={task.id}>
                  <label>
                    <input
                      type="checkbox"
                      checked={task.completed}
                      onChange={() =>
                        setTasks(
                          tasks.map((item) =>
                            item.id === task.id
                              ? { ...item, completed: !item.completed }
                              : item
                          )
                        )
                      }
                    />
                    <span className={task.completed ? 'completed' : ''}>{task.text}<small className={"task-priority priority-" + (task.priority || "Medium").toLowerCase()}>{task.priority || "Medium"} priority</small></span>
                  </label>

                  <button
                    className="delete-button"
                    onClick={() =>
                      setTasks(tasks.filter((item) => item.id !== task.id))
                    }
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
          {tasks.every((task) => task.completed) && <SpaceInvaders />}
        </section>

        <section className="card">
          <h2>Calendar</h2>

          <Calendar
            value={selectedDate}
            onChange={(value) => {
              if (value instanceof Date) setSelectedDate(value)
            }}
          />

          <h3>
            Events for {selectedDate.toLocaleDateString()}
          </h3>

          <div className="input-row">
            <input
              value={newEvent}
              onChange={(e) => setNewEvent(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addEvent()}
              placeholder="Enter an event..."
            />
            <button onClick={addEvent}>Add Event</button>
          </div>

          {selectedEvents.length === 0 ? (
            <p className="empty">No events for this date.</p>
          ) : (
            <ul className="event-list">
              {selectedEvents.map((event) => (
                <li key={event.id}>
                  <span>{event.title}</span>
                  <button
                    className="delete-button"
                    onClick={() =>
                      setEvents(events.filter((item) => item.id !== event.id))
                    }
                  >
                    Delete
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>

      <section className="card focus-timer-card"><h2>Focus Timer</h2><p className="section-description">Set aside uninterrupted time for your most important work.</p><FocusTimer /></section>

      <section className="card notes-card"><h2>Quick Notes</h2><p className="section-description">Keep useful reminders and ideas close at hand. Notes are saved in this browser.</p><div className="input-row"><input value={newNote} onChange={(event) => setNewNote(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addNote()} placeholder="Write a quick note..." /><button onClick={addNote}>Add Note</button></div>{notes.length === 0 ? <p className="empty">No notes yet. Add a reminder or idea.</p> : <ul className="notes-list">{notes.map((note) => <li key={note.id}>{editingNoteId === note.id ? <div className="note-edit-row"><input value={editingNoteText} onChange={(event) => setEditingNoteText(event.target.value)} /><button onClick={() => { setNotes(notes.map((item) => item.id === note.id ? { ...item, text: editingNoteText.trim() || item.text } : item)); setEditingNoteId(null) }}>Save</button></div> : <span>{note.text}</span>}<div className="note-actions">{editingNoteId === note.id ? <button className="text-button" onClick={() => setEditingNoteId(null)}>Cancel</button> : <button className="text-button" onClick={() => { setEditingNoteId(note.id); setEditingNoteText(note.text) }}>Edit</button>}<button className="delete-button" onClick={() => setNotes(notes.filter((item) => item.id !== note.id))}>Delete</button></div></li>)}</ul>}</section>

      <section className="card holidays-card" aria-labelledby="holidays-heading">
        <h2 id="holidays-heading" className="holidays-section-heading">2027 Public Holidays</h2>
        <p className="holidays-intro">Official Philippine holidays and United States federal holidays for planning your year.</p>
        {upcomingHoliday && <div className="upcoming-holiday"><div><span className="section-eyebrow">UP NEXT · {upcomingHoliday.country}</span><strong>{upcomingHoliday.name}</strong><span>{formatHolidayDate(upcomingHoliday.date)}</span></div><b>{daysUntilHoliday === 0 ? "Today" : daysUntilHoliday + " days"}</b></div>}

        <div className="holiday-columns">
          <div className="holiday-country">
            <h3>🇵🇭 Philippines</h3>
            <ul className="holiday-list">
              {philippinesHolidays.map((holiday) => (
                <li key={holiday.date + holiday.name}>
                  <div>
                    <strong>{holiday.name}</strong>
                    <span>{formatHolidayDate(holiday.date)}</span>
                  </div>
                  <small className={holiday.category === 'Regular holiday' ? 'holiday-type regular' : holiday.category === 'Special working day' ? 'holiday-type working' : 'holiday-type'}>
                    {holiday.category}
                  </small>
                </li>
              ))}
            </ul>
            <p className="holiday-note">
              Eid'l Fitr and Eid'l Adha are not included yet; their dates will be added after separate government proclamations.
            </p>
            <a href="https://lawphil.net/executive/proc/proc2026/proc_1427_2026.html" target="_blank" rel="noreferrer">
              Philippine Proclamation No. 1427
            </a>
          </div>

          <div className="holiday-country">
            <h3>🇺🇸 United States</h3>
            <ul className="holiday-list">
              {unitedStatesHolidays.map((holiday) => (
                <li key={holiday.date + holiday.name}>
                  <div>
                    <strong>{holiday.name}</strong>
                    <span>{formatHolidayDate(holiday.date)}</span>
                  </div>
                  <small className="holiday-type">{holiday.category}</small>
                </li>
              ))}
            </ul>
            <p className="holiday-note">
              Dates shown follow the U.S. federal employee holiday schedule. State and employer holidays may differ.
            </p>
            <a href="https://www.opm.gov/policy-data-oversight/pay-leave/federal-holidays/" target="_blank" rel="noreferrer">
              U.S. Office of Personnel Management holiday schedule
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}

export default App
