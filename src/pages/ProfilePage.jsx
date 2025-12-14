import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CardActions,
  Button,
  Stack,
  Avatar,
  Chip,
  Divider,
  Snackbar,
  Alert,
} from '@mui/material';
import { useAppSelector, useAppDispatch } from '../hooks/useRedux';
import { UserFormDialog } from '../components/UserFormDialog';
import { editUser } from '../features/users/usersSlice';
import { setUser } from '../features/auth/authSlice';

export default function ProfilePage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(state => state.auth.user);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  if (!user) return null; // Protected route should ensure this doesn't happen

  const handleEdit = () => setDialogOpen(true);

  console.log('Current user profile:', user);

  const handleSubmit = data => {
    dispatch(editUser({ ...data, id: user.id })).then(action => {
      if (action.meta.requestStatus === 'fulfilled') {
        // Update auth user with the returned profile if the edited user is current user
        dispatch(setUser(action.payload));
        setSnackbar({ open: true, message: 'Profile updated', severity: 'success' });
        setDialogOpen(false);
      } else {
        setSnackbar({ open: true, message: action.payload || 'Failed to update profile', severity: 'error' });
      }
    });
  };

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h5">Profile</Typography>
        <Button variant="contained" onClick={handleEdit}>Edit Profile</Button>
      </Stack>

      <Card>
        <CardContent>
          <Stack direction="row" spacing={2} alignItems="center">
            <Avatar sx={{ width: 72, height: 72 }}>{(user.username || user.firstName || '?')[0]}</Avatar>
            <Box>
              <Typography variant="h6">{`${user.firstName} ${user.lastName}`}</Typography>
              <Typography variant="body2">{user.email}</Typography>
              <Typography variant="body2">Username: {user.username}</Typography>
            </Box>
          </Stack>

          <Divider sx={{ my: 2 }} />

          <Typography variant="subtitle1">Profile details</Typography>
          <Stack spacing={1} sx={{ mt: 1 }}>
            <Typography variant="body2">First Name: {user.firstName}</Typography>
            <Typography variant="body2">Last Name: {user.lastName}</Typography>
            <Typography variant="body2">Email: {user.email}</Typography>
            <Typography variant="body2">Gender: {user.gender}</Typography>
          </Stack>
        </CardContent>
        <CardActions></CardActions>
      </Card>

      <UserFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
        initialData={user}
        isSaving={false}
        key={`profile-${dialogOpen}`}
      />

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ open: false, message: '', severity: 'success' })}>
        <Alert onClose={() => setSnackbar({ open: false, message: '', severity: 'success' })} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
