import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchPostsByUser, createPost, updatePost, deletePost } from './postsAPI';

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  actionStatus: 'idle',
};

export const loadPostsForUser = createAsyncThunk(
  'posts/loadUserPosts',
  async (userId, { rejectWithValue }) => {
    try {
      return await fetchPostsByUser(userId);
    } catch (error) {
      return rejectWithValue(error?.message || 'Failed to load posts');
    }
  }
);

export const addPost = createAsyncThunk('posts/add', async (payload, { rejectWithValue }) => {
  try {
    return await createPost(payload);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to create post');
  }
});

export const editPost = createAsyncThunk('posts/edit', async (payload, { rejectWithValue }) => {
  try {
    return await updatePost(payload);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to update post');
  }
});

export const removePost = createAsyncThunk('posts/remove', async (id, { rejectWithValue }) => {
  try {
    return await deletePost(id);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to delete post');
  }
});

const postsSlice = createSlice({
  name: 'posts',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(loadPostsForUser.pending, state => {
        state.status = 'loading';
      })
      .addCase(loadPostsForUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(loadPostsForUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Error';
      })

      .addCase(addPost.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(addPost.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || 'Failed to add post';
      })
      .addCase(addPost.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded';
        state.items.unshift(action.payload);
      })

      .addCase(editPost.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(editPost.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || 'Failed to update post';
      })
      .addCase(editPost.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded';
        const idx = state.items.findIndex(p => p.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })

      .addCase(removePost.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(removePost.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || 'Failed to delete post';
      })
      .addCase(removePost.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded';
        state.items = state.items.filter(p => p.id !== action.payload);
      });
  },
});

export default postsSlice.reducer;
