import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { fetchUsers, createUser, updateUser, deleteUser } from './usersAPI';

const initialState = {
  items: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  actionStatus: 'idle', // status for create/update/delete
};

export const loadUsers = createAsyncThunk('users/load', async (user, { rejectWithValue }) => {
  try {
    return await fetchUsers(user);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to load users');
  }
});

export const addUser = createAsyncThunk('users/add', async (payload, { rejectWithValue }) => {
  try {
    return await createUser(payload);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to create user');
  }
});

export const editUser = createAsyncThunk('users/edit', async (payload, { rejectWithValue }) => {
  try {
    return await updateUser(payload);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to update user');
  }
});

export const removeUser = createAsyncThunk('users/remove', async (id, { rejectWithValue }) => {
  try {
    return await deleteUser(id);
  } catch (error) {
    return rejectWithValue(error?.message || 'Failed to delete user');
  }
});

const usersSlice = createSlice({
  name: 'users',
  initialState,
  reducers: {},
  extraReducers: builder => {
    builder
      .addCase(loadUsers.pending, state => {
        state.status = 'loading';
      })
      .addCase(loadUsers.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.items = action.payload;
      })
      .addCase(loadUsers.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Error';
      })
      
      // Create user
      .addCase(addUser.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(addUser.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || 'Failed to add user';
      })
      .addCase(addUser.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded';
        state.items.push(action.payload);
      })

      // Edit user
      .addCase(editUser.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(editUser.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || 'Failed to update user';
      })
      .addCase(editUser.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded';
        const idx = state.items.findIndex(u => u.id === action.payload.id);
        if (idx !== -1) state.items[idx] = action.payload;
      })

      // Remove user
      .addCase(removeUser.pending, state => {
        state.actionStatus = 'loading';
      })
      .addCase(removeUser.rejected, (state, action) => {
        state.actionStatus = 'failed';
        state.error = action.payload || 'Failed to delete user';
      })
      .addCase(removeUser.fulfilled, (state, action) => {
        state.actionStatus = 'succeeded';
        state.items = state.items.filter(u => u.id !== action.payload);
      });
  },
});

export default usersSlice.reducer;
