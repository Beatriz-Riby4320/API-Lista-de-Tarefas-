import React, { useState, useEffect } from 'react';
import './App.css';

interface User {
  id: number;
  name: string;
}

interface Todo {
  userId: number;
  id: number;
  title: string;
  completed: boolean;
}

const App: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [activeUserId, setActiveUserId] = useState<number | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const usersRes = await fetch('https://jsonplaceholder.typicode.com/users');
      const todosRes = await fetch('https://jsonplaceholder.typicode.com/todos');
      const usersData = await usersRes.json();
      const todosData = await todosRes.json();

      setUsers(usersData);
      setTodos(todosData);
      setActiveUserId(usersData[0]?.id || null);
    };

    fetchData();
  }, []);

  const atualizarStatusTarefa = async (todoId: number, novoStatus: boolean) => {
    try {
      const response = await fetch(`https://jsonplaceholder.typicode.com/todos/${todoId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ completed: novoStatus }),
      });

      const data = await response.json();
      console.log('Tarefa atualizada:', data);

      setTodos(prevTodos =>
        prevTodos.map(todo =>
          todo.id === todoId ? { ...todo, completed: novoStatus } : todo
        )
      );
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error);
    }
  };

  const excluirTarefa = async (todoId: number) => {
    try {
      const response = await fetch(`https://jsonplaceholder.typicode.com/todos/${todoId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        console.log(`Tarefa ${todoId} excluída com sucesso`);
        setTodos(prevTodos => prevTodos.filter(todo => todo.id !== todoId));
      } else {
        console.error('Erro ao excluir tarefa');
      }
    } catch (error) {
      console.error('Erro na requisição DELETE:', error);
    }
  };

  return (
    <>
      <div className="tabs">
        {users.map(user => (
          <button
            key={user.id}
            className={activeUserId === user.id ? 'active-tab' : ''}
            onClick={() => setActiveUserId(user.id)}
          >
            {user.name}
          </button>
        ))}
      </div>

      <div className="todo-list">
        {todos
          .filter(todo => todo.userId === activeUserId)
          .map(todo => (
            <div key={todo.id} className="todo-item-wrapper">
              <div className="todo-item">
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => atualizarStatusTarefa(todo.id, !todo.completed)}
                />
                <label>{todo.title}</label>
              </div>
              <button className="delete-button" onClick={() => excluirTarefa(todo.id)} aria-label="Excluir tarefa">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  height="24px"
                  viewBox="0 -960 960 960"
                  width="24px"
                  fill="#1f1f1f"
                >
                  <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z" />
                </svg>
              </button>
            </div>
          ))}
      </div>
    </>
  );
};

export default App;
