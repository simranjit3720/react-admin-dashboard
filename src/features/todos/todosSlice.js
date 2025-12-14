import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchTodosByUser, createTodo, updateTodo, deleteTodo } from './todosAPI';

const initialState = {
  items: [],
  status: 'idle',
  error: null,
  actionStatus: 'idle',
};

export const loadTodosForUser = createAsyncThunk(
  'todos/loadUserTodos',
  async (userId, { rejectWithValue }) => {
    try {
      return await fetchTodosByUser(userId);
    } catch (error) {
      return rejectWithValue(error?.message || 'Failed to load todos');
    }
  }
);

export const addTodo = createAsyncThunk('todos/add', async (payload, { rejectWithValue }) => {
  try {
    return await createTodo(payload);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to create todo');
  }
});

export const editTodo = createAsyncThunk('todos/edit', async (payload, { rejectWithValue }) => {
  try {
    return await updateTodo(payload);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to update todo');
  }
});

export const removeTodo = createAsyncThunk('todos/remove', async (id, { rejectWithValue }) => {
  try {
    return await deleteTodo(id);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to delete todo');
  }
});

const todosSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(loadTodosForUser.pending, state => {
        state.status = 'loading';
      })
      .addCase(loadTodosForUser.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(loadTodosForUser.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Error';
      })

      .addCase(addTodo.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(addTodo.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || 'Failed to add todo';
      })
      .addCase(addTodo.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded';
        state.items.unshift(action.payload);
      })

      .addCase(editTodo.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(editTodo.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || 'Failed to update todo';
      })
      .addCase(editTodo.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded';
        const idx = state.items.findIndex(t => t.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })

      .addCase(removeTodo.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(removeTodo.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || 'Failed to delete todo';
      })
      .addCase(removeTodo.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded';
        state.items = state.items.filter(t => t.id !== action.payload);
      });
  },
});

export default todosSlice.reducer;
