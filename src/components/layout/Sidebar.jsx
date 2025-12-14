import React from 'react';
import { Drawer, List, ListItemButton, ListItemIcon, ListItemText, Toolbar } from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import PeopleIcon from '@mui/icons-material/People';
import ArticleIcon from '@mui/icons-material/Article';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ListAltIcon from '@mui/icons-material/ListAlt';
import { Link, useLocation } from 'react-router-dom';

export const SIDEBAR_WIDTH = 240;

export function Sidebar({ mobileOpen, onClose }) {
  const location = useLocation();

  const content = (
    <>
      <Toolbar />
      <List>
        <ListItemButton
          component={Link}
          to="/"
          selected={location.pathname === '/'}
        >
          <ListItemIcon>
            <DashboardIcon />
          </ListItemIcon>
          <ListItemText primary="Dashboard" />
        </ListItemButton>
        {/* <ListItemButton
          component={Link}
          to="/users"
          selected={location.pathname.startsWith('/users')}
        >
          <ListItemIcon>
            <PeopleIcon />
          </ListItemIcon>
          <ListItemText primary="Team Members" />
        </ListItemButton> */}
        <ListItemButton
          component={Link}
          to="/posts"
          selected={location.pathname.startsWith('/posts')}
        >
          <ListItemIcon>
            <ArticleIcon />
          </ListItemIcon>
          <ListItemText primary="My Posts" />
        </ListItemButton>
        <ListItemButton
          component={Link}
          to="/todos"
          selected={location.pathname.startsWith('/todos')}
        >
          <ListItemIcon>
            <ListAltIcon />
          </ListItemIcon>
          <ListItemText primary="My Todos" />
        </ListItemButton>
        <ListItemButton
          component={Link}
          to="/profile"
          selected={location.pathname.startsWith('/profile')}
        >
          <ListItemIcon>
            <AccountCircleIcon />
          </ListItemIcon>
          <ListItemText primary="Profile" />
        </ListItemButton>
      </List>
    </>
  );

  return (
    <>
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH },
        }}
      >
        {content}
      </Drawer>
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': { width: SIDEBAR_WIDTH, boxSizing: 'border-box' },
        }}
        open
      >
        {content}
      </Drawer>
    </>
  );
}
