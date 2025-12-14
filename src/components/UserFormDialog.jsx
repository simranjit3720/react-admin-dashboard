import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
} from '@mui/material';

export function UserFormDialog({ open, onClose, onSubmit, initialData, isSaving }) {
  const [form, setForm] = useState({
    firstName: initialData?.firstName ?? '',
    lastName: initialData?.lastName ?? '',
    email: initialData?.email ?? '',
    age: initialData?.age ?? '',
  });
  const [errors, setErrors] = useState({ firstName: '', email: '', age: '' });

  // Note: this dialog is remounted by the parent when `initialData` or `open` changes
  // to avoid updating state in effects and keep the component simpler.

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const isFormValid = () => {
    if (!form.firstName || form.firstName.trim().length === 0) return false;
    if (!form.email || !emailRegex.test(form.email)) return false;
    if (form.age !== '' && form.age !== undefined) {
      const ageNum = Number(form.age);
      if (Number.isNaN(ageNum) || ageNum < 0 || ageNum > 120) return false;
    }
    return true;
  };

  const validate = () => {
    const newErrors = { firstName: '', email: '', age: '' };
    if (!form.firstName || form.firstName.trim().length === 0) {
      newErrors.firstName = 'First name is required';
    }
    if (!form.email || form.email.trim().length === 0) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = 'Invalid email address';
    }
    if (form.age !== '' && form.age !== undefined) {
      const ageNum = Number(form.age);
      if (Number.isNaN(ageNum)) newErrors.age = 'Age must be a number';
      else if (ageNum < 0 || ageNum > 120) newErrors.age = 'Age must be between 0 and 120';
    }
    setErrors(newErrors);
    return Object.values(newErrors).every(v => !v);
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({
      ...initialData,
      firstName: form.firstName,
      lastName: form.lastName,
      email: form.email,
      age: form.age ? Number(form.age) : undefined,
    });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialData ? 'Edit User' : 'Add User'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="First Name"
            fullWidth
            value={form.firstName}
            onChange={e => {
              setForm({ ...form, firstName: e.target.value });
              if (errors.firstName) setErrors({ ...errors, firstName: '' });
            }}
            error={!!errors.firstName}
            helperText={errors.firstName}
          />
          <TextField
            label="Last Name"
            fullWidth
            value={form.lastName}
            onChange={e => setForm({ ...form, lastName: e.target.value })}
          />
          <TextField
            label="Email"
            fullWidth
            value={form.email}
            onChange={e => {
              setForm({ ...form, email: e.target.value });
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            error={!!errors.email}
            helperText={errors.email}
          />
          <TextField
            label="Age"
            fullWidth
            type="number"
            value={form.age}
            onChange={e => {
              setForm({ ...form, age: e.target.value });
              if (errors.age) setErrors({ ...errors, age: '' });
            }}
            error={!!errors.age}
            helperText={errors.age}
          />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit} disabled={isSaving || !isFormValid()}>
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
