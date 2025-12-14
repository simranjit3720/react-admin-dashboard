import axios from 'axios';

const BASE_URL = 'https://dummyjson.com';

export async function fetchPostsByUser(userId) {
  const res = await axios.get(`${BASE_URL}/posts/user/${userId}?limit=100`);
  return res.data.posts;
}

export async function createPost(post) {
  const payload = {
    title: post.title,
    body: post.body,
    userId: post.userId,
    // tags can be provided as an array or string - dummyjson allows tags
    tags: post.tags,
  };
  const res = await axios.post(`${BASE_URL}/posts/add`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res.data;
}

export async function updatePost(post) {
  const { id, ...payload } = post;
  const res = await axios.put(`${BASE_URL}/posts/${id}`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res.data;
}

export async function deletePost(id) {
  const res = await axios.delete(`${BASE_URL}/posts/${id}`);
  return res.data?.id ?? id;
}
