import React from "react";
import { useNavigate } from "react-router-dom";
import {
    Container,
    Box,
    Button,
    Typography,
    Fade,
} from "@mui/material";
import {
    ArrowBack as ArrowBackIcon,
} from "@mui/icons-material";

import GetInTouch from "./GetInTouch";
import ContactForm from "./ContactForm";


/* floating animated blob keyframes injected via a <style> tag */
const blobKeyframes = `
@keyframes float1 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(30px, -20px) scale(1.05); }
  66% { transform: translate(-20px, 15px) scale(0.95); }
}
@keyframes float2 {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33% { transform: translate(-25px, 20px) scale(0.95); }
  66% { transform: translate(20px, -15px) scale(1.05); }
}
@keyframes gradientText {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
`;

export default function ContactPage() {
    const navigate = useNavigate();

    return (
        <>
            <style>{blobKeyframes}</style>
            <Box
                sx={{
                    minHeight: "100vh",
                    position: "relative",
                    overflow: "hidden",
                    pb: 8,
                }}
            >
                {/* ── Decorative background blobs ── */}
                <Box
                    aria-hidden
                    sx={{
                        position: "fixed",
                        inset: 0,
                        pointerEvents: "none",
                        zIndex: 0,
                    }}
                >
                    <Box
                        sx={{
                            position: "absolute",
                            top: "-10%",
                            left: "-5%",
                            width: { xs: 260, md: 420 },
                            height: { xs: 260, md: 420 },
                            borderRadius: "50%",
                            background:
                                "radial-gradient(circle, rgba(19,236,243,0.15) 0%, transparent 70%)",
                            animation: "float1 12s ease-in-out infinite",
                        }}
                    />
                    <Box
                        sx={{
                            position: "absolute",
                            bottom: "-8%",
                            right: "-6%",
                            width: { xs: 300, md: 500 },
                            height: { xs: 300, md: 500 },
                            borderRadius: "50%",
                            background:
                                "radial-gradient(circle, rgba(150,111,179,0.12) 0%, transparent 70%)",
                            animation: "float2 14s ease-in-out infinite",
                        }}
                    />
                    <Box
                        sx={{
                            position: "absolute",
                            top: "40%",
                            right: "20%",
                            width: { xs: 180, md: 280 },
                            height: { xs: 180, md: 280 },
                            borderRadius: "50%",
                            background:
                                "radial-gradient(circle, rgba(37,99,235,0.08) 0%, transparent 70%)",
                            animation: "float1 16s ease-in-out infinite",
                        }}
                    />
                </Box>

                <Container
                    maxWidth="lg"
                    sx={{ position: "relative", zIndex: 1 }}
                >
                    {/* ── Back button ── */}
                    <Fade in timeout={600}>
                        <Button
                            startIcon={<ArrowBackIcon />}
                            onClick={() => navigate("/")}
                            sx={{
                                mt: 3,
                                mb: 2,
                                textTransform: "none",
                                fontSize: "0.875rem",
                                color: "text.secondary",
                                backdropFilter: "blur(8px)",
                                bgcolor: "rgba(255,255,255,0.05)",
                                borderRadius: "24px",
                                px: 2.5,
                                py: 0.8,
                                border: "1px solid rgba(255,255,255,0.08)",
                                transition: "all 0.3s ease",
                                "&:hover": {
                                    bgcolor: "rgba(255,255,255,0.1)",
                                    border: "1px solid rgba(255,255,255,0.15)",
                                    transform: "translateX(-4px)",
                                },
                            }}
                        >
                            Back to Home
                        </Button>
                    </Fade>

                    {/* ── Hero Section ── */}
                    <Fade in timeout={800}>
                        <Box
                            sx={{
                                textAlign: "center",
                                pt: { xs: 4, md: 6 },
                                pb: { xs: 5, md: 7 },
                            }}
                        >
                            <Typography
                                variant="h2"
                                component="h1"
                                sx={{
                                    fontWeight: 900,
                                    fontSize: {
                                        xs: "2rem",
                                        sm: "2.75rem",
                                        md: "3.5rem",
                                    },
                                    background:
                                        "linear-gradient(135deg, #13ecf3 0%, #966fb3 40%, #2563eb 70%, #13ecf3 100%)",
                                    backgroundSize: "300% 300%",
                                    animation:
                                        "gradientText 6s ease-in-out infinite",
                                    WebkitBackgroundClip: "text",
                                    WebkitTextFillColor: "transparent",
                                    backgroundClip: "text",
                                    mb: 2,
                                    letterSpacing: "-0.02em",
                                }}
                            >
                                Get In Touch
                            </Typography>
                            <Typography
                                variant="h6"
                                sx={{
                                    color: "text.secondary",
                                    fontWeight: 400,
                                    maxWidth: 560,
                                    mx: "auto",
                                    lineHeight: 1.6,
                                    fontSize: {
                                        xs: "0.95rem",
                                        sm: "1.1rem",
                                    },
                                }}
                            >
                                Have a question or want to work together? We'd
                                love to hear from you. Fill out the form below or
                                reach out through any of our channels.
                            </Typography>
                        </Box>
                    </Fade>

                    {/* ── Main two‑column area ── */}
                    <Fade in timeout={1000}>
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: { xs: "column", md: "row" },
                                gap: { xs: 3, md: 4 },
                                alignItems: "flex-start",
                            }}
                        >
                            {/* Left — contact info */}
                            <Box
                                sx={{
                                    flex: { md: "0 0 380px" },
                                    width: { xs: "100%" },
                                }}
                            >
                                <GetInTouch />
                            </Box>

                            {/* Right — contact form */}
                            <Box sx={{ flex: 1, width: "100%" }}>
                                <ContactForm />
                            </Box>
                        </Box>
                    </Fade>


                </Container>
            </Box>
        </>
    );
}
