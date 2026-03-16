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
            <Container maxWidth="lg" sx={{ width: "100%" }}>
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
                        width: "100%",
                        maxWidth: { xs: "100%", lg: "1040px" },
                        margin: "auto",
                        position: "relative",
                        background: "linear-gradient(135deg, #f7f4ff 0%, #f9fbff 45%, #f7fff9 100%)"
                    }}
                >
                    <Box
                        aria-hidden
                        sx={{
                            position: "absolute",
                            inset: 0,
                            pointerEvents: "none"
                        }}
                    >
                        <Box
                            component="svg"
                            viewBox="0 0 240 180"
                            sx={{
                                position: "absolute",
                                top: -30,
                                left: -20,
                                width: { xs: 140, md: 200 },
                                opacity: 0.5
                            }}
                        >
                            <defs>
                                <linearGradient id="bubbleA" x1="0" x2="1">
                                    <stop offset="0%" stopColor="#7b6cff" />
                                    <stop offset="100%" stopColor="#62d2ff" />
                                </linearGradient>
                            </defs>
                            <path
                                d="M20 110C-5 70 20 20 70 10c60-12 130 20 140 70s-45 90-110 90C55 170 35 140 20 110z"
                                fill="url(#bubbleA)"
                            />
                            <circle cx="78" cy="66" r="12" fill="#ffffff" opacity="0.6" />
                            <circle cx="120" cy="42" r="6" fill="#ffffff" opacity="0.45" />
                        </Box>
                        <Box
                            component="svg"
                            viewBox="0 0 260 220"
                            sx={{
                                position: "absolute",
                                bottom: -40,
                                right: -40,
                                width: { xs: 160, md: 240 },
                                opacity: 0.45
                            }}
                        >
                            <defs>
                                <linearGradient id="bubbleB" x1="0" x2="1">
                                    <stop offset="0%" stopColor="#33c7a0" />
                                    <stop offset="100%" stopColor="#9be68b" />
                                </linearGradient>
                            </defs>
                            <path
                                d="M210 40c40 35 45 95 5 135s-110 55-155 30C15 180 0 140 20 95 40 45 90 15 145 20c35 3 50 0 65 20z"
                                fill="url(#bubbleB)"
                            />
                            <path
                                d="M105 120c8-10 28-12 40-5"
                                fill="none"
                                stroke="#ffffff"
                                strokeWidth="8"
                                strokeLinecap="round"
                                opacity="0.6"
                            />
                        </Box>
                    </Box>
                    <Grid
                        container
                        alignItems="stretch"
                        direction={{ xs: "column", md: "row" }}
                        sx={{ flexWrap: { xs: "wrap", md: "nowrap" } }}
                    >
                        <GetInTouch />
                        <ContactForm />
                    </Grid>
                </Paper>
            </Container>
        </Box>
    );
}
