import PropertiesContent from "@/components/PropertiesContent";
import { Container, Typography, Box, AppBar, Toolbar } from "@mui/material";
import { Home as HomeIcon } from "@mui/icons-material";

export default function Home() {
  return (
    <Box sx={{ minHeight: "100vh", display: "flex", flexDirection: "column", bgcolor: "background.default" }}>
      {/* Header */}
      <AppBar position='static' elevation={1} color='default' sx={{ bgcolor: "background.paper" }}>
        <Container maxWidth='xl'>
          <Toolbar disableGutters sx={{ py: 1 }}>
            <HomeIcon sx={{ mr: 2, color: "primary.main" }} />
            <Typography
              variant='h5'
              component='h1'
              sx={{
                flexGrow: 1,
                fontWeight: 700,
                color: "text.primary",
              }}
            >
              Property Rentals
            </Typography>
          </Toolbar>
        </Container>
      </AppBar>

      <Box component='main' sx={{ flexGrow: 1 }}>
        {/* Hero Section */}
        <Container maxWidth='xl' sx={{ py: { xs: 4, md: 8 } }}>
          <Box sx={{ mb: { xs: 4, md: 6 }, textAlign: "center" }}>
            <Typography
              variant='h2'
              component='h2'
              gutterBottom
              sx={{
                fontWeight: 700,
                color: "text.primary",
                mb: 2,
              }}
            >
              Find Your Perfect Stay
            </Typography>
            <Typography
              variant='h6'
              color='text.secondary'
              sx={{
                maxWidth: 700,
                mx: "auto",
                fontWeight: 400,
              }}
            >
              Browse through our collection of beautiful properties and book your next vacation home
            </Typography>
          </Box>
        </Container>

        {/* Properties Content with Map */}
        <PropertiesContent />
      </Box>

      {/* Footer */}
      <Box
        component='footer'
        sx={{
          bgcolor: "background.paper",
          borderTop: 1,
          borderColor: "divider",
          mt: "auto",
        }}
      >
        <Container maxWidth='xl'>
          <Box sx={{ py: 4, textAlign: "center" }}>
            <Typography variant='body2' color='text.secondary'>
              © 2025 Property Rentals. All rights reserved.
            </Typography>
          </Box>
        </Container>
      </Box>
    </Box>
  );
}
