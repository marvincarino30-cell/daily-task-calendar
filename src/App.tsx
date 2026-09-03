import { useState } from "react";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";

type Task = { id: number; text: string; completed: boolean };
type CalendarEvent = { id: number; date: string; title: string };

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [newTask, setNewTask] = useState("");
  const [newEvent, setNewEvent] = useState("");
  const [selectedDate, setSelectedDate] = useState(new Date());

  const date = selectedDate.toLocaleDateString("en-CA");

  function addTask() {
    if (!newTask.trim()) return;
    setTasks([...tasks, { id: Date.now(), text: newTask.trim(), completed: false }]);
    setNewTask("");
  }

  function addEvent() {
    if (!newEvent.trim()) return;
    setEvents([...events, { id: Date.now(), date, title: newEvent.trim() }]);
    setNewEvent("");
  }

  return (
    <div className="app">
      <header>
        <h1>Marvin Cariño Schedule</h1>
        <p>Manage your daily tasks and schedule.</p>
      </header>
      <main className="dashboard">
        <section className="card">
          <h2>My Daily Tasks</h2>
          <div className="input-row">
            <input value={newTask} onChange={(e) => setNewTask(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addTask()} placeholder="Enter a task..." />
            <button onClick={addTask}>Add Task</button>
          </div>
          {tasks.length === 0 ? <p className="empty">No tasks yet.</p> : <ul className="task-list">{tasks.map((task) => <li key={task.id}><label><input type="checkbox" checked={task.completed} onChange={() => setTasks(tasks.map((t) => t.id === task.id ? { ...t, completed: !t.completed } : t))} /><span className={task.completed ?" completed":""}>{task.text}</span></label><button onClick={() => setTasks(tasks.filter((t) => t.id !== task.id))}>Delete</button></li>)} </ul>}
        </section>
        <section className="card">
          <h2>Calendar</h2>
          <Calendar value={selectedDate} onChange={(value) => { if (value instanceof Date) setSelectedDate(value); }} />
          <h3>Events for {date}</h3>
          <div className="input-row">
            <input value={newEvent} onChange={(e) => setNewEvent(e.target.value)} placeholder="Enter an event..." />
            <button onClick={addEvent}>Add Event</button>
          </div>
          <p>No events for this date.</p>
        </section>
      </main>
    </div>
  );
}

export default App;
