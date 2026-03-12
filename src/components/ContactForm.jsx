import React from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Box,
  TextField,
  Button,
  Typography,
  Paper,
  Grid,
  Stack,
} from "@mui/material";
import { 
  Email as EmailIcon, 
  Phone as PhoneIcon, 
  ArrowBack as ArrowBackIcon 
} from "@mui/icons-material";

export default function CompactContactForm() {
  const navigate = useNavigate();

  return (
    <Box 
      sx={{ 
        minHeight: "100vh", 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center", 
        bgcolor: "grey.50",
        p: 2
      }}
    >

      <Container maxWidth="md">
        
        <Button 
          startIcon={<ArrowBackIcon />} 
          onClick={() => navigate("/")}
          sx={{ mb: 2, textTransform: 'none', fontSize: '0.875rem' }}
        >
          Back
        </Button>

        <Paper 
          elevation={4} 
          sx={{ 
            borderRadius: 3, 
            overflow: "hidden",

            maxWidth: "900px", 
            margin: "auto" 
          }}
        >
          <Grid container alignItems="stretch">
            
            <Grid 
              item xs={12} md={5}
              sx={{ 
                bgcolor: "primary.main", 
                color: "primary.contrastText", 
                p: { xs: 3, md: 5 }, 
                display: "flex",
                flexDirection: "column",
                justifyContent: "center"
              }}
            >
              <Typography variant="h4" fontWeight="700" gutterBottom>
                Get in touch
              </Typography>
              <Typography variant="body2" sx={{ mb: 4, opacity: 0.8, lineHeight: 1.6 }}>
                We'd love to hear from you. Our team is here to help.
              </Typography>

              <Stack spacing={2}>
                <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                  <EmailIcon fontSize="small" />
                  <Typography variant="body2">support@company.com</Typography>
                </Box>
                <Box sx={{ display: "flex", gap: 1.5, alignItems: "center" }}>
                  <PhoneIcon fontSize="small" />
                  <Typography variant="body2">+1 (555) 000-0000</Typography>
                </Box>
              </Stack>
            </Grid>

            {/* RIGHT SIDE: Form (White) */}
            <Grid 
              item xs={12} md={7} 
              sx={{ 
                p: { xs: 3, md: 5 }, 
                bgcolor: "background.paper",
                display: "flex",
                justifyContent: "center",
                alignItems: "center"
              }}
            >
              <Box 
                component="form" 
                sx={{ width: "100%", maxWidth: "340px" }} 
              >
                <Typography variant="h6" fontWeight="700" sx={{ mb: 3 }}>
                  Send a Message
                </Typography>
                
                <Stack spacing={2}> 
                  <TextField size="small" fullWidth label="Name" variant="outlined" required />
                  <TextField size="small" fullWidth label="Email" type="email" variant="outlined" required />
                  <TextField size="small" fullWidth label="Subject" variant="outlined" />
                  <TextField 
                    size="small"
                    fullWidth 
                    label="Message" 
                    multiline 
                    rows={3} 
                    variant="outlined" 
                    required 
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    fullWidth
                    sx={{ mt: 1, py: 1.2, fontWeight: 700, textTransform: 'none' }}
                  >
                    Submit
                  </Button>
                </Stack>
              </Box>
            </Grid>

          </Grid>
        </Paper>
      </Container>
    </Box>
  );
}