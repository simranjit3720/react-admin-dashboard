import axios from 'axios';

const BASE_URL = 'https://dummyjson.com';

export async function fetchTodosByUser(userId) {
  const res = await axios.get(`${BASE_URL}/todos/user/${userId}?limit=100`);
  return res.data.todos;
}

export async function createTodo(todo) {
  const payload = {
    userId: todo.userId,
    todo: todo.todo,
    completed: !!todo.completed,
  };
  const res = await axios.post(`${BASE_URL}/todos/add`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res.data;
}

export async function updateTodo(todo) {
  const { id, ...payload } = todo;
  const res = await axios.put(`${BASE_URL}/todos/${id}`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res.data;
}

export async function deleteTodo(id) {
  const res = await axios.delete(`${BASE_URL}/todos/${id}`);
  return res.data?.id ?? id;
}
