import axios from 'axios';

const BASE_URL = 'https://dummyjson.com';

export async function fetchUsers(user) {
  const res = await axios.get(`${BASE_URL}/users?limit=100`);
   return res.data.users.filter(
      (u) => u.email === user.email
    );
}

export async function createUser(user) {
  // dummyjson supports adding a user at POST /users/add
  const payload = {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    age: user.age,
  };
  const res = await axios.post(`${BASE_URL}/users/add`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  // returns created user object
  return res.data;
}

export async function updateUser(user) {
  // dummyjson supports PUT /users/{id}
  const { id, ...payload } = user;
  const res = await axios.put(`${BASE_URL}/users/${id}`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res.data;
}

export async function deleteUser(id) {
  // dummyjson supports DELETE /users/{id}
  const res = await axios.delete(`${BASE_URL}/users/${id}`);
  // return deleted id to be consistent with existing slice logic
  return res.data?.id ?? id;
}
