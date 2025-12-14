import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  CircularProgress,
  Stack,
  TextField,
  TablePagination,
  Snackbar,
  Alert,
  InputAdornment,
  Checkbox,
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import CheckIcon from '@mui/icons-material/Check';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { loadTodosForUser, addTodo, editTodo, removeTodo } from '../features/todos/todosSlice';
import { TodoFormDialog } from '../components/TodoFormDialog';

export default function TodosPage() {
  const dispatch = useAppDispatch();
  const { items, status, error, actionStatus } = useAppSelector(state => state.todos);
  const user = useAppSelector(state => state.auth.user);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    if (user && status === 'idle') {
      dispatch(loadTodosForUser(user.id)).then(action => {
        if (action.meta.requestStatus === 'rejected') {
          setSnackbar({ open: true, message: action.payload || 'Failed to load todos', severity: 'error' });
        }
      });
    }
  }, [dispatch, user, status]);

  const handleAddClick = () => {
    setEditingTodo(null);
    setDialogOpen(true);
  };

  const handleEditClick = todo => {
    setEditingTodo(todo);
    setDialogOpen(true);
  };

  const handleDeleteClick = id => {
    if (!window.confirm('Are you sure you want to delete this todo?')) return;
    setDeletingId(id);
    dispatch(removeTodo(id)).then(action => {
      if (action.meta.requestStatus === 'fulfilled') {
        setSnackbar({ open: true, message: 'Todo deleted', severity: 'success' });
      } else {
        setSnackbar({ open: true, message: action.payload || 'Failed to delete todo', severity: 'error' });
      }
      setDeletingId(null);
    });
  };

  const handleToggleComplete = (todo) => {
    if (!user) {
      setSnackbar({ open: true, message: 'You must be logged in', severity: 'error' });
      return;
    }
    const payload = { ...todo, completed: !todo.completed, userId: user.id };
    dispatch(editTodo(payload)).then(action => {
      if (action.meta.requestStatus === 'fulfilled') setSnackbar({ open: true, message: 'Todo updated', severity: 'success' });
    });
  };

  const handleSubmit = data => {
    if (!user) {
      setSnackbar({ open: true, message: 'You must be logged in', severity: 'error' });
      return;
    }
    const payload = { ...data, userId: user.id };
    if (editingTodo) {
      dispatch(editTodo(payload)).then(action => {
        if (action.meta.requestStatus === 'fulfilled') {
          setDialogOpen(false);
          setSnackbar({ open: true, message: 'Todo updated', severity: 'success' });
        } else {
          setSnackbar({ open: true, message: action.payload || 'Failed to update todo', severity: 'error' });
        }
      });
    } else {
      dispatch(addTodo(payload)).then(action => {
        if (action.meta.requestStatus === 'fulfilled') {
          setDialogOpen(false);
          setSnackbar({ open: true, message: 'Todo created', severity: 'success' });
        } else {
          setSnackbar({ open: true, message: action.payload || 'Failed to create todo', severity: 'error' });
        }
      });
    }
  };

  const handleCloseSnackbar = () => setSnackbar({ open: false, message: '', severity: 'success' });

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2} spacing={2}>
        <Typography variant="h5">My Todos</Typography>
        <Box sx={{ flex: 1, mx: 2 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by todo text"
            value={search}
            onChange={e => {
              setSearch(e.target.value);
              setPage(0);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />
        </Box>
        <Button variant="contained" startIcon={<AddIcon />} onClick={handleAddClick}>
          Create Todo
        </Button>
      </Stack>

      {status === 'loading' && (
        <Box display="flex" justifyContent="center" my={4}>
          <CircularProgress />
        </Box>
      )}

      {error && (
        <Typography color="error" mb={2}>
          {error}
        </Typography>
      )}

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Todo</TableCell>
              <TableCell>Completed</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(() => {
              const q = search.trim().toLowerCase();
              const filtered = q
                ? items.filter(u => (u.todo || '').toLowerCase().indexOf(q) !== -1)
                : items;
              const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
              if (!filtered.length && status === 'succeeded') {
                return (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      No todos match your search.
                    </TableCell>
                  </TableRow>
                );
              }
              return paginated.map(todo => (
                <TableRow key={todo.id}>
                  <TableCell>{todo.todo}</TableCell>
                  <TableCell>
                    <Checkbox checked={!!todo.completed} onChange={() => handleToggleComplete(todo)}/>                  </TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleEditClick(todo)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDeleteClick(todo.id)} disabled={deletingId === todo.id}>
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ));
            })()}
          </TableBody>
        </Table>
      </TableContainer>

      <TablePagination
        component="div"
        count={search ? items.filter(u => (u.todo || '').toLowerCase().includes(search.toLowerCase())).length : items.length}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={e => {
          setRowsPerPage(Number(e.target.value));
          setPage(0);
        }}
        rowsPerPageOptions={[5, 10, 25]}
      />

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <TodoFormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onSubmit={handleSubmit} initialData={editingTodo} isSaving={actionStatus === 'loading'} key={`${editingTodo?.id ?? 'new'}-${dialogOpen}`} />
    </Box>
  );
}
