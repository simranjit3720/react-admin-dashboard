import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Stack,
  FormControlLabel,
  Checkbox,
} from '@mui/material';

export function TodoFormDialog({ open, onClose, onSubmit, initialData, isSaving }) {
  const [form, setForm] = useState({
    todo: initialData?.todo ?? '',
    completed: initialData?.completed ?? false,
  });
  const [errors, setErrors] = useState({ todo: '' });

  const isFormValid = () => {
    if (!form.todo || form.todo.trim().length === 0) return false;
    return true;
  };

  const validate = () => {
    const newErrors = { todo: '' };
    if (!form.todo || form.todo.trim().length === 0) newErrors.todo = 'Todo text is required';
    setErrors(newErrors);
    return Object.values(newErrors).every(v => !v);
  };

  const handleSubmit = () => {
    if (!validate()) return;
    onSubmit({ ...initialData, todo: form.todo, completed: !!form.completed });
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialData ? 'Edit Todo' : 'Create Todo'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Todo"
            fullWidth
            value={form.todo}
            onChange={e => {
              setForm({ ...form, todo: e.target.value });
              if (errors.todo) setErrors({ ...errors, todo: '' });
            }}
            error={!!errors.todo}
            helperText={errors.todo}
          />
          <FormControlLabel
            control={
              <Checkbox
                checked={!!form.completed}
                onChange={e => setForm({ ...form, completed: e.target.checked })}
              />
            }
            label="Completed"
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
