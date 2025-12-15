import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
import { loginRequest } from './authAPI';

// Try to hydrate auth from localStorage (persisted on successful login)
const savedAuth = (() => {
  try {
    return JSON.parse(localStorage.getItem('auth'));
  } catch {
    return null;
  }
})();

if (savedAuth?.token) {
  // set default Authorization header for axios
  axios.defaults.headers.common['Authorization'] = `Bearer ${savedAuth.token}`;
}

const initialState = {
  user: savedAuth?.user ?? null,
  token: savedAuth?.token ?? null,
  status: 'idle',
  error: null,
};

export const login = createAsyncThunk('auth/login', async (payload, { rejectWithValue }) => {
  try {
    const user = await loginRequest(payload);
    return user;
  } catch (err) {
    const message = err?.response?.data?.message || 'Login failed';
    return rejectWithValue(message);
  }
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout(state) {
      state.user = null;
      state.token = null;
      state.status = 'idle';
      state.error = null;
      // clear persisted auth
      try {
        localStorage.removeItem('auth');
      } catch {
        // ignore
      }
      // clear axios auth header
      try {
        delete axios.defaults.headers.common['Authorization'];
      } catch {
        // ignore
      }
    },
    setUser(state, action) {
      state.user = action.payload;
      // keep token in sync if provided
      if (action.payload?.accessToken) state.token = action.payload.accessToken;
      // persist to localStorage
      try {
        localStorage.setItem('auth', JSON.stringify({ user: state.user, token: state.token }));
      } catch {
        // ignore
      }
      // set axios header if token exists
      if (state.token) axios.defaults.headers.common['Authorization'] = `Bearer ${state.token}`;
    },
  },
  extraReducers: builder => {
    builder
      .addCase(login.pending, state => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.user = action.payload;
        state.token = action.payload?.accessToken ?? null;
        // persist auth to localStorage
        try {
          localStorage.setItem('auth', JSON.stringify({ user: action.payload, token: state.token }));
        } catch {
          // ignore
        }
        // set axios default header
        if (state.token) axios.defaults.headers.common['Authorization'] = `Bearer ${state.token}`;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Login failed';
      });
  },
});

export const { logout, setUser } = authSlice.actions;
export default authSlice.reducer;
