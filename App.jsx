import React, { useEffect, useState } from 'react'
import axios from 'axios'
import TaskList from './components/TaskList'

const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function App() {
    const [tasks, setTasks] = useState([]);
    const [title, setTitle] = useState('');
    const [desc, setDesc] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchTasks();
    }, []);

    async function fetchTasks() {
        setLoading(true);
        try {
            const res = await axios.get(API + '/tasks');
            setTasks(res.data);
        } catch (err) {
            alert('Failed to load tasks: ' + err.message);
        } finally {
            setLoading(false);
        }
    }

    async function addTask(e) {
        e.preventDefault();
        if (!title.trim()) return alert('Title required');
        try {
            const res = await axios.post(API + '/tasks', { title, description: desc });
            setTasks(prev => [res.data, ...prev]);
            setTitle(''); setDesc('');
        } catch (err) {
            alert('Create failed: ' + err.message);
        }
    }

    async function updateStatus(id, status) {
        try {
            const res = await axios.put(API + '/tasks/' + id, { status });
            setTasks(prev => prev.map(t => t._id === id ? res.data : t));
        } catch (err) {
            alert('Update failed');
        }
    }

    async function deleteTask(id) {
        if (!confirm('Delete this task?')) return;
        try {
            await axios.delete(API + '/tasks/' + id);
            setTasks(prev => prev.filter(t => t._id !== id));
        } catch (err) {
            alert('Delete failed');
        }
    }

    return (
        <div className="container">
            <header>
                <h1>Task Manager</h1>
                <p>Create and track your tasks — simple & deployable.</p>
            </header>

            <section className="new-task">
                <form onSubmit={addTask}>
                    <input placeholder="Task title" value={title} onChange={e=>setTitle(e.target.value)} />
                    <input placeholder="Short description (optional)" value={desc} onChange={e=>setDesc(e.target.value)} />
                    <button type="submit">Add Task</button>
                </form>
            </section>

            <section>
                {loading ? <p>Loading tasks…</p> : <TaskList tasks={tasks} onStatus={updateStatus} onDelete={deleteTask} />}
            </section>

            <footer>
                <small>Built with React • Backend: Express + MongoDB</small>
            </footer>
        </div>
    )
}
