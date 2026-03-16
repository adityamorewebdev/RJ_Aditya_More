import React from "react";
import {
    Grid,
    Typography,
    Stack,
    Box,
} from "@mui/material";

export default function GetInTouch() {
    return (
        <Grid
            item
            xs={12}
            md={6}
            sx={{
                bgcolor: "primary.main",
                color: "primary.contrastText",
                p: { xs: 4, md: 6 },
                display: "flex",
                flexDirection: "column",
                justifyContent: "center"
            }}
        >
            <Typography variant="h4" component="h1" fontWeight="800" gutterBottom>
                Contact Us
            </Typography>

            <Typography variant="h5" component="h3" fontWeight="500" sx={{ mb: 2, opacity: 0.9 }}>
                Contact Information
            </Typography>

            <Typography variant="body1" sx={{ mb: 6, opacity: 0.8, maxWidth: '400px' }}>
                Fill out the form to contact us. We'll get back to you as soon as possible.
            </Typography>

            <Stack spacing={3}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Typography sx={{ fontSize: '1.5rem' }}>📧</Typography>
                    <Typography variant="body1" fontWeight="500">
                        info@example.com
                    </Typography>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Typography sx={{ fontSize: '1.5rem' }}>📞</Typography>
                    <Typography variant="body1" fontWeight="500">
                        (123) 456-7890
                    </Typography>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <Typography sx={{ fontSize: '1.5rem' }}>📍</Typography>
                    <Typography variant="body1" fontWeight="500">
                        123 Main St Anytown, USA
                    </Typography>
                </Box>
            </Stack>
        </Grid>
    );
}