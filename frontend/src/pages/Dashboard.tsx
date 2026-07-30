import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api } from '../api/axios';
import { useAuth } from '../context/AuthContext';

interface Task {
  id: string | number;
  title: string;
  description?: string;
  status: string;
}

export default function Dashboard() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [title, setTitle] = useState('');
  const { logout } = useAuth();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    }
  };

  useEffect(() => {
    const socket = io('http://localhost:3000', {
      withCredentials: true,
    });

    socket.on('taskCreated', (newTask: Task) => {
      setTasks((prev) => [newTask, ...prev]);
    });

    socket.on('taskUpdated', (updatedTask: Task) => {
      setTasks((prev) =>
        prev.map((task) => (task.id === updatedTask.id ? updatedTask : task))
      );
    });

    socket.on('taskDeleted', (payload: any) => {
      const deletedId = typeof payload === 'object' && payload !== null && 'id' in payload 
        ? payload.id 
        : payload;

      setTasks((prev) => prev.filter((task) => String(task.id) !== String(deletedId)));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    
    try {
      await api.post('/tasks', { title });
      setTitle(''); 
    } catch (error) {
      console.error('Failed to create task:', error);
    }
  };

  const handleDelete = async (id: string | number) => {
    try {
      await api.delete(`/tasks/${id}`);
    } catch (error) {
      console.error('Failed to delete task:', error);
    }
  };

  return (
    <div style={{ padding: '20px', maxWidth: '600px', margin: '50px auto', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h2>Мои задачи</h2>
        <button 
          onClick={logout} 
          style={{ padding: '8px 12px', cursor: 'pointer', background: '#ff4d4f', color: 'white', border: 'none', borderRadius: '4px' }}
        >
          Выйти
        </button>
      </div>
      
      <form onSubmit={handleCreate} style={{ display: 'flex', gap: '10px', marginBottom: '30px' }}>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Что нужно сделать?"
          style={{ flex: 1, padding: '10px', fontSize: '16px' }}
        />
        <button type="submit" style={{ padding: '10px 20px', cursor: 'pointer', background: '#1890ff', color: 'white', border: 'none', borderRadius: '4px' }}>
          Добавить
        </button>
      </form>

      <ul style={{ listStyle: 'none', padding: 0 }}>
        {tasks.length === 0 && <p style={{ color: '#888', textAlign: 'center' }}>Задач пока нет. Создайте первую!</p>}
        {tasks.map((task) => (
          <li key={task.id} style={{ 
            border: '1px solid #eee', 
            padding: '15px', 
            marginBottom: '10px', 
            display: 'flex', 
            justifyContent: 'space-between',
            alignItems: 'center',
            borderRadius: '4px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
          }}>
            <span style={{ fontSize: '16px' }}>{task.title} <strong>[{task.status}]</strong></span>
            <button 
              onClick={() => handleDelete(task.id)} 
              style={{ cursor: 'pointer', color: '#ff4d4f', background: 'none', border: '1px solid #ff4d4f', padding: '5px 10px', borderRadius: '4px' }}
            >
              Удалить
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}