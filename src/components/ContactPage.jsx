import React from "react";
import { useNavigate } from "react-router-dom";
import {
    Container,
    Box,
    Paper,
    Grid,
    Button,
} from "@mui/material";
import {
    ArrowBack as ArrowBackIcon
} from "@mui/icons-material";

import GetInTouch from "./GetInTouch";
import ContactForm from "./ContactForm";

export default function ContactPage() {
    const navigate = useNavigate();

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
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
                        <GetInTouch />
                        <ContactForm />
                    </Grid>
                </Paper>
            </Container>
        </Box>
    );
}