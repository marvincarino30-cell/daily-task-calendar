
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
