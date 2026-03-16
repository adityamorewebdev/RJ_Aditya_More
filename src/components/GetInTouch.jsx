import React from "react";
import {
    Grid,
    Typography,
    Stack,
    Box,
} from "@mui/material";
import {
    EmailRounded,
    LocalPhoneRounded,
    PlaceRounded
} from "@mui/icons-material";

export default function GetInTouch() {
    return (
        <Grid
            item
            xs={12}
            md={5}
            sx={{
                bgcolor: "primary.main",
                color: "primary.contrastText",
                p: { xs: 4, md: 6 },
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                position: "relative",
                overflow: "hidden"
            }}
        >
            <Box
                aria-hidden
                sx={{
                    position: "absolute",
                    inset: 0,
                    opacity: 0.15,
                    backgroundImage:
                        "radial-gradient(circle at 20% 20%, #ffffff 0 2px, transparent 3px), radial-gradient(circle at 80% 30%, #ffffff 0 2px, transparent 3px), radial-gradient(circle at 50% 80%, #ffffff 0 2px, transparent 3px)",
                    backgroundSize: "60px 60px"
                }}
            />
            <Typography variant="h4" component="h1" fontWeight="800" gutterBottom>
                Contact Us
            </Typography>

            <Typography variant="h5" component="h2" fontWeight="500" sx={{ mb: 1.5, opacity: 0.9 }}>
                Let us know what you need
            </Typography>

            <Typography variant="body1" sx={{ mb: 5, opacity: 0.85, maxWidth: "420px" }}>
                Share your idea, ask a question, or request a demo. We'll respond within 24 hours on business days.
            </Typography>

            <Stack spacing={3}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <EmailRounded sx={{ opacity: 0.9 }} />
                    <Typography variant="body1" fontWeight="500">
                        info@example.com
                    </Typography>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <LocalPhoneRounded sx={{ opacity: 0.9 }} />
                    <Typography variant="body1" fontWeight="500">
                        (123) 456-7890
                    </Typography>
                </Box>

                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                    <PlaceRounded sx={{ opacity: 0.9 }} />
                    <Typography variant="body1" fontWeight="500">
                        123 Main St Anytown, USA
                    </Typography>
                </Box>
            </Stack>

            <Box
                aria-hidden
                component="svg"
                viewBox="0 0 360 180"
                sx={{
                    position: "absolute",
                    bottom: -10,
                    right: -40,
                    width: { xs: 220, md: 300 },
                    opacity: 0.3
                }}
            >
                <path
                    d="M40 120c40-50 110-70 180-50s100 70 95 95-60 15-130 10-120 5-140-20 5-20-5-35z"
                    fill="#ffffff"
                />
                <path
                    d="M120 40l30 30-20 5-10-35zM190 25l18 24-18 6-8-30z"
                    fill="#ffffff"
                    opacity="0.7"
                />
            </Box>
        </Grid>
    );
}
