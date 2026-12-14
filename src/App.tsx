
import { useEffect, useState } from 'react'
import Calendar from 'react-calendar'
import 'react-calendar/dist/Calendar.css'
import './App.css'

type Task = {
  id: number
  text: string
  completed: boolean
}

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
  const [newEvent, setNewEvent] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [currentTime, setCurrentTime] = useState(new Date())

  useEffect(() => {
    const timer = window.setInterval(() => setCurrentTime(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const date = getDateKey(selectedDate)

  useEffect(() => {
    localStorage.setItem('dailyTasks', JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem('calendarEvents', JSON.stringify(events))
  }, [events])

  function addTask() {
    if (!newTask.trim()) return

    setTasks([
      ...tasks,
      {
        id: Date.now(),
        text: newTask.trim(),
        completed: false,
      },
    ])

    setNewTask('')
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

  return (
    <div className="app">
      <header className="app-header">
        <h1>Marvin Cariño Schedule</h1>
        <p>Manage your daily tasks and schedule.</p>
      </header>

      <section className="country-layout" aria-label="Country clocks and holidays">
        <div className="country-row philippines-row">
          <section className="card holiday-side" aria-labelledby="philippines-holidays-heading">
            <h2 id="philippines-holidays-heading">🇵🇭 Philippines Holidays 2027</h2>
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
          </section>

          <div className="clock-card">
            <p className="clock-location">Philippines</p>
            <h2>Manila</h2>
            <p className="clock-time">
              {new Intl.DateTimeFormat('en-PH', {
                timeZone: 'Asia/Manila',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
              }).format(currentTime)}
            </p>
            <p className="clock-date">
              {new Intl.DateTimeFormat('en-PH', {
                timeZone: 'Asia/Manila',
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              }).format(currentTime)}
            </p>
          </div>
        </div>

        <div className="country-row united-states-row">
          <div className="clock-card">
            <p className="clock-location">United States</p>
            <h2>Cincinnati, Ohio</h2>
            <p className="clock-time">
              {new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/New_York',
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hour12: true,
              }).format(currentTime)}
            </p>
            <p className="clock-date">
              {new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/New_York',
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              }).format(currentTime)}
            </p>
          </div>

          <section className="card holiday-side" aria-labelledby="us-holidays-heading">
            <h2 id="us-holidays-heading">🇺🇸 United States Holidays 2027</h2>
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
          </section>
        </div>
      </section>

      <main className="dashboard">
        <section className="card">
          <h2>My Daily Tasks</h2>

          <div className="input-row">
            <input
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addTask()}
              placeholder="Enter a task..."
            />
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
                    <span className={task.completed ? 'completed' : ''}>
                      {task.text}
                    </span>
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

    </div>
  )
}

export default App
