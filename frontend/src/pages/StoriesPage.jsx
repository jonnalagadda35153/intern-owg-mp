import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiFetch } from '../api'

function StoriesPage() {
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  const [stories, setStories] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState('General')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadData = async () => {
      try {
        const [me, storyList] = await Promise.all([
          apiFetch('/api/me', { token }),
          apiFetch('/api/stories', { token }),
        ])
        setCurrentUser(me)
        setStories(storyList)
      } catch (err) {
        const authError =
          err.message === 'Could not validate credentials' ||
          err.message === 'Invalid username or password'
        if (authError) {
          localStorage.removeItem('token')
          navigate('/login')
          return
        }
        setError(`Could not load stories: ${err.message}`)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [navigate, token])

  const handleCreateStory = async (event) => {
    event.preventDefault()
    setError('')

    try {
      const newStory = await apiFetch('/api/stories', {
        method: 'POST',
        token,
        body: { title, description, category },
      })

      setStories((prevStories) => [newStory, ...prevStories])
      setTitle('')
      setDescription('')
      setCategory('General')
    } catch (err) {
      setError(`Could not create story: ${err.message}`)
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    navigate('/login')
  }

  if (loading) {
    return <div className="page">Loading stories...</div>
  }

  return (
    <div className="page">
      <div className="card">
        <div className="top-row">
          <h1>My Stories</h1>
          <button onClick={logout}>Logout</button>
        </div>

        <p>Logged in as: {currentUser?.username}</p>

        <form onSubmit={handleCreateStory} className="story-form">
          <h2>Create Story</h2>

          <label>Title</label>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            required
          />

          <label>Category</label>
          <input
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            required
          />

          <button type="submit">Create</button>
        </form>

        {error ? <p className="error">{error}</p> : null}

        <h2>Your Story List</h2>
        {stories.length === 0 ? <p>No stories yet.</p> : null}

        <ul className="story-list">
          {stories.map((story) => (
            <li key={story.id}>
              <Link to={`/stories/${story.id}`}>{story.title} (View/Edit)</Link>
              <span>{story.category}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default StoriesPage
