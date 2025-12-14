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

export function PostFormDialog({ open, onClose, onSubmit, initialData, isSaving }) {
  const [form, setForm] = useState({
    title: initialData?.title ?? '',
    body: initialData?.body ?? '',
    tags: (initialData?.tags && initialData.tags.join(', ')) ?? '',
  });
  const [errors, setErrors] = useState({ title: '', body: '' });

  const isFormValid = () => {
    if (!form.title || form.title.trim().length === 0) return false;
    if (!form.body || form.body.trim().length === 0) return false;
    return true;
  };

  const validate = () => {
    const newErrors = { title: '', body: '' };
    if (!form.title || form.title.trim().length === 0) newErrors.title = 'Title is required';
    if (!form.body || form.body.trim().length === 0) newErrors.body = 'Body is required';
    setErrors(newErrors);
    return Object.values(newErrors).every(v => !v);
  };

  const handleSubmit = () => {
    if (!validate()) return;
    const payload = {
      ...initialData,
      title: form.title,
      body: form.body,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()) : undefined,
    };
    onSubmit(payload);
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>{initialData ? 'Edit Post' : 'Create Post'}</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ mt: 1 }}>
          <TextField
            label="Title"
            fullWidth
            value={form.title}
            onChange={e => {
              setForm({ ...form, title: e.target.value });
              if (errors.title) setErrors({ ...errors, title: '' });
            }}
            error={!!errors.title}
            helperText={errors.title}
          />
          <TextField
            label="Body"
            fullWidth
            multiline
            rows={4}
            value={form.body}
            onChange={e => {
              setForm({ ...form, body: e.target.value });
              if (errors.body) setErrors({ ...errors, body: '' });
            }}
            error={!!errors.body}
            helperText={errors.body}
          />
          <TextField
            label="Tags (comma separated)"
            fullWidth
            value={form.tags}
            onChange={e => setForm({ ...form, tags: e.target.value })}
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
