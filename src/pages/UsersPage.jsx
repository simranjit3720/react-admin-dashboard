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
} from '@mui/material';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import SearchIcon from '@mui/icons-material/Search';
import { useAppDispatch, useAppSelector } from '../hooks/useRedux';
import { loadUsers, addUser, editUser, removeUser } from '../features/users/usersSlice';
import { UserFormDialog } from '../components/UserFormDialog';

export default function UsersPage() {
  const dispatch = useAppDispatch();
  const { items, status, error, actionStatus } = useAppSelector(state => state.users);
  const user = useAppSelector(state => state.auth.user);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    if (status === 'idle') {
      dispatch(loadUsers(user)).then(action => {
        if (action.meta.requestStatus === 'rejected') {
          setSnackbar({ open: true, message: action.payload || 'Failed to load users', severity: 'error' });
        }
      });
    }
  }, [dispatch, status, user]);

  // removed: schedule snackbar via loadUsers promise to avoid sync setState in effect

  const handleAddClick = () => {
    setEditingUser(null);
    setDialogOpen(true);
  };

  const handleEditClick = user => {
    setEditingUser(user);
    setDialogOpen(true);
  };

  const handleDeleteClick = id => {
    // Confirm delete
    if (!window.confirm('Are you sure you want to delete this user?')) return;
    setDeletingId(id);
    dispatch(removeUser(id)).then(action => {
      if (action.meta.requestStatus === 'fulfilled') {
        setSnackbar({ open: true, message: 'User deleted', severity: 'success' });
      } else {
        setSnackbar({ open: true, message: action.payload || 'Failed to delete user', severity: 'error' });
      }
      setDeletingId(null);
    });
  };

  const handleSubmit = data => {
    if (editingUser) {
      dispatch(editUser(data)).then(action => {
        if (action.meta.requestStatus === 'fulfilled') {
          setDialogOpen(false);
          setSnackbar({ open: true, message: 'User updated', severity: 'success' });
        } else {
          setSnackbar({ open: true, message: action.payload || 'Failed to update user', severity: 'error' });
        }
      });
    } else {
      dispatch(addUser(data)).then(action => {
        if (action.meta.requestStatus === 'fulfilled') {
          setDialogOpen(false);
          setSnackbar({ open: true, message: 'User added', severity: 'success' });
        } else {
          setSnackbar({ open: true, message: action.payload || 'Failed to add user', severity: 'error' });
        }
      });
    }
  };

  const handleCloseSnackbar = () => setSnackbar({ open: false, message: '', severity: 'success' });

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2} spacing={2}>
        <Typography variant="h5">Users</Typography>
        <Box sx={{ flex: 1, mx: 2 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by first, last, or email"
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
          Add User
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
              <TableCell>First Name</TableCell>
              <TableCell>Last Name</TableCell>
              <TableCell>Email</TableCell>
              <TableCell>Age</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(() => {
              const q = search.trim().toLowerCase();
              const filtered = q
                ? items.filter(
                    u =>
                      `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().indexOf(q) !== -1
                  )
                : items;
              const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
              if (!filtered.length && status === 'succeeded') {
                return (
                  <TableRow>
                    <TableCell colSpan={5} align="center">
                      No users match your search.
                    </TableCell>
                  </TableRow>
                );
              }
              return paginated.map(user => (
              <TableRow key={user.id}>
                <TableCell>{user.firstName}</TableCell>
                <TableCell>{user.lastName}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{user.age}</TableCell>
                <TableCell align="right">
                  <IconButton size="small" onClick={() => handleEditClick(user)}>
                    <EditIcon />
                  </IconButton>
                  <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteClick(user.id)}
                      disabled={deletingId === user.id}
                    >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
              ));
            })()}

            {/* handled by the filtered, paginated render above */}
          </TableBody>
        </Table>
      </TableContainer>
      <TablePagination
        component="div"
        count={search ? items.filter(u => `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())).length : items.length}
        page={page}
        onPageChange={(_, newPage) => setPage(newPage)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={e => {
          setRowsPerPage(Number(e.target.value));
          setPage(0);
        }}
        rowsPerPageOptions={[5, 10, 25]}
      />

      <Snackbar open={snackbar.open} autoHideDuration={4000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

      <UserFormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSubmit={handleSubmit}
        initialData={editingUser}
        isSaving={actionStatus === 'loading'}
        key={`${editingUser?.id ?? 'new'}-${dialogOpen}`}
      />
    </Box>
  );
}
