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
import { loadPostsForUser, addPost, editPost, removePost } from '../features/posts/postsSlice';
import { PostFormDialog } from '../components/PostFormDialog';

export default function PostsPage() {
  const dispatch = useAppDispatch();
  const { items, status, error, actionStatus } = useAppSelector(state => state.posts);
  const user = useAppSelector(state => state.auth.user);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState('');
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    if (user && status === 'idle') {
      dispatch(loadPostsForUser(user.id)).then(action => {
        if (action.meta.requestStatus === 'rejected') {
          setSnackbar({ open: true, message: action.payload || 'Failed to load posts', severity: 'error' });
        }
      });
    }
  }, [dispatch, user, status]);

  const handleAddClick = () => {
    setEditingPost(null);
    setDialogOpen(true);
  };

  const handleEditClick = post => {
    setEditingPost(post);
    setDialogOpen(true);
  };

  const handleDeleteClick = id => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    setDeletingId(id);
    dispatch(removePost(id)).then(action => {
      if (action.meta.requestStatus === 'fulfilled') {
        setSnackbar({ open: true, message: 'Post deleted', severity: 'success' });
      } else {
        setSnackbar({ open: true, message: action.payload || 'Failed to delete post', severity: 'error' });
      }
      setDeletingId(null);
    });
  };

  const handleSubmit = data => {
    if (!user) {
      setSnackbar({ open: true, message: 'You must be logged in', severity: 'error' });
      return;
    }
    const payload = { ...data, userId: user.id };
    if (editingPost) {
      dispatch(editPost(payload)).then(action => {
        if (action.meta.requestStatus === 'fulfilled') {
          setDialogOpen(false);
          setSnackbar({ open: true, message: 'Post updated', severity: 'success' });
        } else {
          setSnackbar({ open: true, message: action.payload || 'Failed to update post', severity: 'error' });
        }
      });
    } else {
      dispatch(addPost(payload)).then(action => {
        if (action.meta.requestStatus === 'fulfilled') {
          setDialogOpen(false);
          setSnackbar({ open: true, message: 'Post created', severity: 'success' });
        } else {
          setSnackbar({ open: true, message: action.payload || 'Failed to create post', severity: 'error' });
        }
      });
    }
  };

  const handleCloseSnackbar = () => setSnackbar({ open: false, message: '', severity: 'success' });

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2} spacing={2}>
        <Typography variant="h5">My Posts</Typography>
        <Box sx={{ flex: 1, mx: 2 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search by title or body"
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
          Create Post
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
              <TableCell>Title</TableCell>
              <TableCell>Body</TableCell>
              <TableCell>Tags</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {(() => {
              const q = search.trim().toLowerCase();
              const filtered = q
                ? items.filter(u => `${u.title} ${u.body}`.toLowerCase().indexOf(q) !== -1)
                : items;
              const paginated = filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);
              if (!filtered.length && status === 'succeeded') {
                return (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      No posts match your search.
                    </TableCell>
                  </TableRow>
                );
              }
              return paginated.map(post => (
                <TableRow key={post.id}>
                  <TableCell>{post.title}</TableCell>
                  <TableCell>{post.body}</TableCell>
                  <TableCell>{(post.tags || []).join(', ')}</TableCell>
                  <TableCell align="right">
                    <IconButton size="small" onClick={() => handleEditClick(post)}>
                      <EditIcon />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => handleDeleteClick(post.id)} disabled={deletingId === post.id}>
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
        count={search ? items.filter(u => `${u.title} ${u.body}`.toLowerCase().includes(search.toLowerCase())).length : items.length}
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

      <PostFormDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onSubmit={handleSubmit} initialData={editingPost} isSaving={actionStatus === 'loading'} key={`${editingPost?.id ?? 'new'}-${dialogOpen}`} />
    </Box>
  );
}
