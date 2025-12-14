import React, { useEffect } from 'react';
import { Card, CardContent, Grid, Typography, CircularProgress, Box, Button } from '@mui/material';
import { useAppSelector, useAppDispatch } from '../hooks/useRedux';
import { loadPostsForUser } from '../features/posts/postsSlice';
import { loadTodosForUser } from '../features/todos/todosSlice';

export default function DashboardPage() {
  const dispatch = useAppDispatch();
  const username = useAppSelector(state => state.auth.user?.username);
  const user = useAppSelector(state => state.auth.user);

  const posts = useAppSelector(state => state.posts.items);
  const postsStatus = useAppSelector(state => state.posts.status);
  const todos = useAppSelector(state => state.todos.items);
  const todosStatus = useAppSelector(state => state.todos.status);

  useEffect(() => {
    if (user) {
      if (postsStatus === 'idle') dispatch(loadPostsForUser(user.id));
      if (todosStatus === 'idle') dispatch(loadTodosForUser(user.id));
    }
  }, [user, postsStatus, todosStatus, dispatch]);


  const getViewCount = post => Number(post?.views ?? (typeof post?.reactions === 'number' ? post.reactions : 0) ?? 0);
  const getLikes = post => {
    if (!post) return 0;
    if (post.reactions && typeof post.reactions === 'object') return Number(post.reactions.likes ?? 0);
    // if reactions is a number, we treat it as generic reactions/likes
    if (typeof post.reactions === 'number') return post.reactions;
    return 0;
  };
  const getDislikes = post => {
    if (!post) return 0;
    if (post.reactions && typeof post.reactions === 'object') return Number(post.reactions.dislikes ?? 0);
    return 0;
  };
  const topPost = posts && posts.length > 0 ? posts.reduce((best, p) => (getViewCount(p) > getViewCount(best) ? p : best), posts[0]) : null;

  const statCardSx = { height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', minHeight: 180 };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Typography variant="h4" gutterBottom>
          Welcome, {username}
        </Typography>
      </Grid>
      {/* <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6">Total Users</Typography>
            <Typography variant="h3">{usersCount}</Typography>
          </CardContent>
        </Card>
      </Grid> */}
      <Grid item xs={12} md={3}>
        <Card sx={statCardSx}>
          <CardContent>
            <Typography variant="h6">My Posts</Typography>
            {postsStatus === 'loading' ? (
              <Box display="flex" justifyContent="center" alignItems="center" py={2}>
                <CircularProgress size={28} />
              </Box>
            ) : (
              <Typography variant="h3">{posts.length}</Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={3}>
        <Card sx={statCardSx}>
          <CardContent>
            <Typography variant="h6">Top Post</Typography>
            {postsStatus === 'loading' ? (
              <Box display="flex" justifyContent="center" alignItems="center" py={2}>
                <CircularProgress size={28} />
              </Box>
            ) : topPost ? (
              <Box>
                <Typography variant="subtitle1" noWrap sx={{ maxWidth: 360 }}>
                  {topPost.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Views: {getViewCount(topPost)}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Likes: {getLikes(topPost)} • Dislikes: {getDislikes(topPost)}
                </Typography>
                {/* <Box mt={1}>
                  <Button variant="outlined" size="small" endIcon={<OpenInNewIcon />} onClick={() => navigate('/posts')}>
                    View Posts
                  </Button>
                </Box> */}
              </Box>
            ) : (
              <Typography variant="body2">No posts yet</Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
      <Grid item xs={12} md={3}>
        <Card sx={statCardSx}>
          <CardContent>
            <Typography variant="h6">Todos (Completed / Pending)</Typography>
            {todosStatus === 'loading' ? (
              <Box display="flex" justifyContent="center" alignItems="center" py={2}>
                <CircularProgress size={28} />
              </Box>
            ) : (
              <Typography variant="h3">
                {todos.filter(t => t.completed).length} / {todos.length - todos.filter(t => t.completed).length}
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
      {/* <Grid item xs={12} md={3}>
        <Card sx={statCardSx}>
          <CardContent>
            <Typography variant="h6">Overview</Typography>
            <Typography variant="body2" color="text.secondary">
              This dashboard uses React, Material UI, Redux Toolkit, and a public API (DummyJSON)
              with authentication and user management.
            </Typography>
          </CardContent>
        </Card>
      </Grid> */}
    </Grid>
  );
}
