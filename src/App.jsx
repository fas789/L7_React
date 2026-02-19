import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:3001/tasks';

const App = () => {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCell, setEditingCell] = useState({ id: null, field: null });
  const [editValue, setEditValue] = useState('');
  const [newTask, setNewTask] = useState({ description: '', status: 'active', deadline: '' });

  useEffect(() => {
    fetch(API_URL)
      .then(res => res.json())
      .then(setTasks)
      .catch(() => alert('Сервер Node.js не запущен!'));
  }, []);

  const handleAddTask = async () => {
    if (!newTask.description.trim() || !newTask.deadline) {
      alert('Заполните все поля!');
      return;
    }

    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newTask, id: Date.now() })
      });
      const data = await res.json();
      setTasks([...tasks, data]);
      setIsModalOpen(false);
      setNewTask({ description: '', status: 'active', deadline: '' });
    } catch (err) {
      alert('Ошибка при добавлении задачи');
    }
  };

  const handleDelete = async (id) => {
    try {
      await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      setTasks(prev => prev.filter(t => t.id !== id));
    } catch (err) {
      alert('Ошибка при удалении задачи');
    }
  };

  const updateTask = async (id, updatedData) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedData)
      });
      const data = await res.json();
      setTasks(prev => prev.map(t => t.id === id ? data : t));
      setEditingCell({ id: null, field: null });
    } catch (err) {
      alert('Ошибка при обновлении задачи');
    }
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return task.status === 'active';
    if (filter === 'completed') return ['completed', 'cancelled'].includes(task.status);
    return true;
  });

  const formatDate = (date) => date?.split('-').reverse().join('.') || '';

  const statusLabels = {
    active: 'Активная задача',
    completed: 'Задача выполнена',
    cancelled: 'Задача отменена'
  };

  return (
    <div className="App">
      <header className="header">
        <div className="header-content">
          <div className="nav-left">
            <div
              className={`nav-item ${filter === 'all' ? 'active' : ''}`}
              onClick={() => setFilter('all')}
            >
              Все задачи
            </div>
            <div
              className={`nav-item ${filter === 'active' ? 'active' : ''}`}
              onClick={() => setFilter('active')}
            >
              Активные задачи
            </div>
          </div>
          <div
            className={`nav-item ${filter === 'completed' ? 'active' : ''}`}
            onClick={() => setFilter('completed')}
          >
            Выполненные задачи
          </div>
        </div>
      </header>

      <main className="container">
        <div className="content-wrapper">
          <div className="table-container">
            <table className="todo-table">
              <thead>
                <tr>
                  <th className="col-description">Описание</th>
                  <th className="col-status">Статус</th>
                  <th className="col-deadline">Дедлайн</th>
                  <th className="col-action"></th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map(task => (
                  <tr key={task.id}>
                    <td onClick={() => {
                      setEditingCell({ id: task.id, field: 'description' });
                      setEditValue(task.description);
                    }}>
                      {editingCell.id === task.id && editingCell.field === 'description' ? (
                        <input
                          autoFocus
                          className="table-input"
                          value={editValue}
                          onChange={e => setEditValue(e.target.value)}
                          onBlur={() => updateTask(task.id, { description: editValue })}
                          onKeyDown={e => e.key === 'Enter' && updateTask(task.id, { description: editValue })}
                        />
                      ) : task.description}
                    </td>

                    <td onClick={() => {
                      setEditingCell({ id: task.id, field: 'status' });
                      setEditValue(task.status);
                    }}>
                      {editingCell.id === task.id && editingCell.field === 'status' ? (
                        <select
                          autoFocus
                          className={`table-select status-${editValue}`}
                          value={editValue}
                          onChange={e => updateTask(task.id, { status: e.target.value })}
                          onBlur={() => setEditingCell({ id: null })}
                        >
                          <option value="active" className="opt-active">Активная задача</option>
                          <option value="completed" className="opt-done">Задача выполнена</option>
                          <option value="cancelled" className="opt-cancelled">Задача отменена</option>
                        </select>
                      ) : (
                        <div className={`status-badge status-${task.status}`}>
                          {statusLabels[task.status]} <span>∨</span>
                        </div>
                      )}
                    </td>

                    <td onClick={() => {
                      setEditingCell({ id: task.id, field: 'deadline' });
                      setEditValue(task.deadline);
                    }}>
                      {editingCell.id === task.id && editingCell.field === 'deadline' ? (
                        <input
                          type="date"
                          autoFocus
                          className="table-input"
                          value={editValue}
                          onChange={e => setEditValue(e.target.value)}
                          onBlur={() => updateTask(task.id, { deadline: editValue })}
                        />
                      ) : formatDate(task.deadline)}
                    </td>

                    <td>
                      <button className="delete-btn" onClick={() => handleDelete(task.id)}>
                        <svg viewBox="0 0 14 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M1 4H13M2 4V14C2 14.5304 2.21071 15.0391 2.58579 15.4142C2.96086 15.7893 3.46957 16 4 16H10C10.5304 16 11.0391 15.7893 11.4142 15.4142C11.7893 15.0391 12 14.5304 12 14V4M5 4V1C5 0.734784 5.10536 0.48043 5.29289 0.292893C5.48043 0.105357 5.73478 0 6 0H8C8.26522 0 8.51957 0.105357 8.70711 0.292893C8.89464 0.48043 9 0.734784 9 1V4M5 7V13M9 7V13" stroke="black" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="add-task-btn-container">
            <button className="btn-primary" onClick={() => setIsModalOpen(true)}>
              Добавить задачу
            </button>
          </div>
        </div>
      </main>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h3>Добавить задачу</h3>
            
            <div style={{ marginBottom: 15 }}>
              <label>Описание</label>
              <input
                value={newTask.description}
                onChange={e => setNewTask({ ...newTask, description: e.target.value })}
                placeholder="Введите описание задачи"
              />
            </div>

            <div style={{ marginBottom: 15 }}>
              <label>Статус</label>
              <select
                className="modal-select"
                value={newTask.status}
                onChange={e => setNewTask({ ...newTask, status: e.target.value })}
                style={{
                  backgroundColor: 
                    newTask.status === 'active' ? '#F8E1E4' :
                    newTask.status === 'completed' ? '#DCEDC8' :
                    '#FFF9C4'
                }}
              >
                <option value="active" style={{ backgroundColor: '#F8E1E4' }}>Активная задача</option>
                <option value="completed" style={{ backgroundColor: '#DCEDC8' }}>Задача выполнена</option>
                <option value="cancelled" style={{ backgroundColor: '#FFF9C4' }}>Задача отменена</option>
              </select>
            </div>

            <div style={{ marginBottom: 25 }}>
              <label>Дедлайн</label>
              <input
                type="date"
                value={newTask.deadline}
                onChange={e => setNewTask({ ...newTask, deadline: e.target.value })}
              />
            </div>

            <div style={{ textAlign: 'center' }}>
              <button className="btn-primary" onClick={handleAddTask}>
                Добавить задачу
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;