import React, { useState } from 'react';
import { Box, Toolbar } from '@mui/material';
import { Sidebar, SIDEBAR_WIDTH } from './Sidebar';
import { Topbar } from './Topbar';

export function MainLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleMenuToggle = () => setMobileOpen(prev => !prev);

  return (
    <Box sx={{ display: 'flex' }}>
      <Topbar onMenuClick={handleMenuToggle} />
      <Sidebar mobileOpen={mobileOpen} onClose={handleMenuToggle} />
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          // Ensure main content is offset by the sidebar on larger screens
          ml: { sm: `${SIDEBAR_WIDTH}px` },
          width: { sm: `calc(100% - ${SIDEBAR_WIDTH}px)` },
          // Ensure top spacing for the fixed Topbar so content isn't covered
        }}
      >
        <Toolbar />
        {children}
      </Box>
    </Box>
  );
}
