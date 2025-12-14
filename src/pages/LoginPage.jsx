import React, { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Container,
  TextField,
  Typography,
  Paper,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { login } from '../features/auth/authSlice';
import { Navigate } from 'react-router-dom';

export default function LoginPage() {
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector(state => state.auth);
  const [username, setUsername] = useState('emilys');
  const [password, setPassword] = useState('emilyspass');

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = e => {
    e.preventDefault();
    dispatch(login({ username, password }));
  };

  return (
    <Container component="main" maxWidth="xs">
      <Box
        component={Paper}
        elevation={3}
        sx={{ mt: 8, p: 4, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      >
        <Avatar sx={{ m: 1, bgcolor: 'secondary.main' }}>
          <LockOutlinedIcon />
        </Avatar>
        <Typography component="h1" variant="h5">
          Sign in
        </Typography>
        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1 }}>
          <TextField
            margin="normal"
            fullWidth
            label="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <TextField
            margin="normal"
            fullWidth
            label="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
          {error && (
            <Typography color="error" variant="body2">
              {error}
            </Typography>
          )}
          <Button
            type="submit"
            fullWidth
            variant="contained"
            sx={{ mt: 3, mb: 2 }}
            disabled={status === 'loading'}
          >
            {status === 'loading' ? 'Signing in...' : 'Sign In'}
          </Button>
          {/* <Typography variant="caption" color="text.secondary">
            Demo credentials: emilys / emilyspass (DummyJSON API)
          </Typography> */}
        </Box>
      </Box>
    </Container>
  );
}
