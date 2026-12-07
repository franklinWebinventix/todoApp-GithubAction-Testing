import { useMemo, useState } from 'react'
import './App.css'

const STORAGE_KEY = 'daylist-todos'

const iconPaths = {
  check: <path d="m5 12 4 4L19 6" />,
  plus: <path d="M12 5v14m-7-7h14" />,
  edit: (
    <>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
    </>
  ),
  trash: (
    <>
      <path d="M3 6h18" />
      <path d="M8 6V4h8v2m3 0-1 14H6L5 6" />
      <path d="M10 11v5m4-5v5" />
    </>
  ),
  close: <path d="m18 6-12 12M6 6l12 12" />,
}

function Icon({ name, size = 18 }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {iconPaths[name]}
    </svg>
  )
}

function readTodos() {
  try {
    const savedTodos = window.localStorage.getItem(STORAGE_KEY)
    if (!savedTodos) return { todos: [], error: '' }

    const parsedTodos = JSON.parse(savedTodos)
    if (!Array.isArray(parsedTodos)) {
      return { todos: [], error: 'Your saved tasks could not be read.' }
    }

    const todos = parsedTodos.filter(
      (todo) =>
        todo &&
        typeof todo.id === 'string' &&
        typeof todo.title === 'string' &&
        typeof todo.completed === 'boolean',
    )
    return { todos, error: '' }
  } catch {
    return { todos: [], error: 'Your saved tasks could not be read.' }
  }
}

function App() {
  const [initialState] = useState(readTodos)
  const [todos, setTodos] = useState(initialState.todos)
  const [storageError, setStorageError] = useState(initialState.error)
  const [newTodo, setNewTodo] = useState('')
  const [filter, setFilter] = useState('all')
  const [editingId, setEditingId] = useState(null)
  const [editingTitle, setEditingTitle] = useState('')

  function updateTodos(updater) {
    const updatedTodos = updater(todos)
    setTodos(updatedTodos)

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedTodos))
      setStorageError('')
    } catch {
      setStorageError('Changes could not be saved in this browser.')
    }
  }

  const completedCount = todos.filter((todo) => todo.completed).length
  const activeCount = todos.length - completedCount
  const progress = todos.length ? Math.round((completedCount / todos.length) * 100) : 0

  const visibleTodos = useMemo(
    () =>
      todos.filter((todo) => {
        if (filter === 'active') return !todo.completed
        if (filter === 'completed') return todo.completed
        return true
      }),
    [todos, filter],
  )

  function addTodo(event) {
    event.preventDefault()
    const title = newTodo.trim()
    if (!title) return

    updateTodos((currentTodos) => [
      { id: crypto.randomUUID(), title, completed: false },
      ...currentTodos,
    ])
    setNewTodo('')
  }

  function toggleTodo(id) {
    updateTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  function deleteTodo(id) {
    updateTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id))
    if (editingId === id) setEditingId(null)
  }

  function startEditing(todo) {
    setEditingId(todo.id)
    setEditingTitle(todo.title)
  }

  function saveEdit(id) {
    const title = editingTitle.trim()
    if (!title) return

    updateTodos((currentTodos) =>
      currentTodos.map((todo) => (todo.id === id ? { ...todo, title } : todo)),
    )
    setEditingId(null)
  }

  function clearCompleted() {
    updateTodos((currentTodos) => currentTodos.filter((todo) => !todo.completed))
  }

  const [today] = useState(() =>
    new Intl.DateTimeFormat('en', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(new Date()),
  )

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="Daylist home">
          <span className="brand-mark"><Icon name="check" size={19} /></span>
          <span>daylist</span>
        </a>
        <p className="today-label">{today}</p>
      </header>

      <section className="workspace" aria-labelledby="page-title">
        <div className="intro">
          <div>
            <p className="eyebrow">My First Automated Deployment</p>
            <h1 id="page-title">Make room for<br className="mobile-break" /> what matters.</h1>
            <p className="intro-copy">A little progress adds up. What’s on your mind?</p>
          </div>
          <div className="daily-note" aria-label="A gentle reminder">
            <span className="note-sparkle">✳</span>
            <span>One thing at a time<br /><strong>You’ve got this.</strong></span>
          </div>
        </div>

        <form className="composer" onSubmit={addTodo}>
          <label className="visually-hidden" htmlFor="new-todo">Add a task</label>
          <input
            id="new-todo"
            type="text"
            placeholder="Add a task to your list..."
            value={newTodo}
            onChange={(event) => setNewTodo(event.target.value)}
            maxLength={160}
          />
          <button type="submit" className="add-button" disabled={!newTodo.trim()}>
            <Icon name="plus" size={18} />
            <span>Add task</span>
          </button>
        </form>

        <section className="progress-card" aria-label="Task progress">
          <div className="progress-copy">
            <div>
              <p className="progress-title">Today’s progress</p>
              <p className="progress-subtitle">
                {todos.length === 0
                  ? 'Your day is a blank canvas.'
                  : completedCount === todos.length
                    ? 'Everything is wrapped up. Nice work!'
                    : `${activeCount} ${activeCount === 1 ? 'thing' : 'things'} left on your list`}
              </p>
            </div>
            <span className="progress-count">{completedCount}<span> / {todos.length}</span></span>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-label="Tasks completed"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
        </section>

        <div className="list-heading">
          <h2>Your tasks <span>{todos.length}</span></h2>
          {completedCount > 0 && (
            <button type="button" className="clear-button" onClick={clearCompleted}>
              Clear completed
            </button>
          )}
        </div>

        <div className="task-panel">
          <div className="filters" role="tablist" aria-label="Filter tasks">
            {[
              ['all', 'All', todos.length],
              ['active', 'To do', activeCount],
              ['completed', 'Done', completedCount],
            ].map(([value, label, count]) => (
              <button
                type="button"
                role="tab"
                aria-selected={filter === value}
                className={`filter-button${filter === value ? ' is-selected' : ''}`}
                key={value}
                onClick={() => setFilter(value)}
              >
                {label}<span>{count}</span>
              </button>
            ))}
          </div>

          {visibleTodos.length > 0 ? (
            <ul className="task-list">
              {visibleTodos.map((todo) => (
                <li className={`task-row${todo.completed ? ' is-completed' : ''}`} key={todo.id}>
                  <button
                    type="button"
                    className="check-button"
                    aria-label={todo.completed ? `Mark ${todo.title} as not done` : `Complete ${todo.title}`}
                    aria-pressed={todo.completed}
                    onClick={() => toggleTodo(todo.id)}
                  >
                    {todo.completed && <Icon name="check" size={15} />}
                  </button>
                  {editingId === todo.id ? (
                    <form
                      className="edit-form"
                      onSubmit={(event) => {
                        event.preventDefault()
                        saveEdit(todo.id)
                      }}
                    >
                      <label className="visually-hidden" htmlFor={`edit-${todo.id}`}>Edit task</label>
                      <input
                        id={`edit-${todo.id}`}
                        autoFocus
                        maxLength={160}
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                        onKeyDown={(event) => {
                          if (event.key === 'Escape') setEditingId(null)
                        }}
                      />
                      <button type="submit" className="save-button" disabled={!editingTitle.trim()}>
                        Save
                      </button>
                      <button
                        type="button"
                        className="icon-button"
                        aria-label="Cancel editing"
                        onClick={() => setEditingId(null)}
                      >
                        <Icon name="close" />
                      </button>
                    </form>
                  ) : (
                    <>
                      <span className="task-title">{todo.title}</span>
                      <div className="task-actions">
                        <button
                          type="button"
                          className="icon-button"
                          aria-label={`Edit ${todo.title}`}
                          onClick={() => startEditing(todo)}
                        >
                          <Icon name="edit" />
                        </button>
                        <button
                          type="button"
                          className="icon-button delete-button"
                          aria-label={`Delete ${todo.title}`}
                          onClick={() => deleteTodo(todo.id)}
                        >
                          <Icon name="trash" />
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <span className="empty-icon"><Icon name="check" size={23} /></span>
              <p className="empty-title">
                {todos.length === 0
                  ? 'A fresh start.'
                  : filter === 'active'
                    ? 'All caught up.'
                    : 'Nothing checked off yet.'}
              </p>
              <p className="empty-copy">
                {todos.length === 0
                  ? 'Add your first task above and take it from there.'
                  : filter === 'active'
                    ? 'You’ve made it through your list. Enjoy the breathing room.'
                    : 'Complete a task and it’ll find its way here.'}
              </p>
            </div>
          )}
        </div>
        {storageError && <p className="storage-message" role="status">{storageError}</p>}
      </section>

      <footer className="footer">
        <span>Made for your everyday.</span>
        <span>Progress, not perfection <span aria-hidden="true">✳</span></span>
      </footer>
    </main>
  )
}

export default App
