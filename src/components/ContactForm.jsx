import React from "react";
import {
    TextField,
    Button,
    Typography,
    Stack,
    Box,
    Alert,
    Collapse,
    CircularProgress,
} from "@mui/material";
import {
    Send as SendIcon,
    CheckCircleOutline as SuccessIcon,
} from "@mui/icons-material";

import { z } from "zod";

const contactSchema = z.object({
    name: z
        .string()
        .min(2, "Name is too short")
        .regex(/^[A-Za-z\s'-]+$/, "Name can't include special characters"),
    email: z.string().email("Invalid email address"),
    subject: z.string(),
    message: z.string().min(10, "Please write at least 10 characters"),
});

const API_URL = import.meta.env.VITE_API_URL;

/* custom styled text field */
const inputSx = {
    "& .MuiOutlinedInput-root": {
        borderRadius: "12px",
        bgcolor: "rgba(255,255,255,0.03)",
        transition: "all 0.3s ease",
        "& fieldset": {
            borderColor: "rgba(255,255,255,0.08)",
            transition: "all 0.3s ease",
        },
        "&:hover fieldset": {
            borderColor: "rgba(255,255,255,0.15)",
        },
        "&.Mui-focused fieldset": {
            borderColor: "primary.main",
            borderWidth: "1.5px",
        },
        "&.Mui-focused": {
            bgcolor: "rgba(19,236,243,0.03)",
        },
    },
    "& .MuiInputLabel-root": {
        fontSize: "0.9rem",
    },
};

export default function ContactForm() {
    const [errors, setErrors] = React.useState({});
    const [formData, setFormData] = React.useState({
        name: "",
        email: "",
        subject: "",
        message: "",
    });
    const [loading, setLoading] = React.useState(false);
    const [success, setSuccess] = React.useState(false);
    const [submitError, setSubmitError] = React.useState("");

    const handleSubmit = async (event) => {
        event.preventDefault();
        const form = event.currentTarget;

        if (!(form instanceof HTMLFormElement)) {
            console.error("The element is not a HTMLFormElement");
            return;
        }

        const data = new FormData(event.currentTarget);
        const payload = Object.fromEntries(data.entries());
        const result = contactSchema.safeParse(payload);

        if (!result.success) {
            const fieldErrors = result.error.flatten().fieldErrors;
            setErrors(
                Object.fromEntries(
                    Object.entries(fieldErrors).map(([key, val]) => [
                        key,
                        val[0],
                    ])
                )
            );
            return;
        }

        setErrors({});
        setLoading(true);
        setSubmitError("");

        try {
            const response = await fetch(`${API_URL}/api/contacts`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(result.data),
            });

            const json = await response.json();

            if (!response.ok) {
                console.error("Server error:", json.message);
                setSubmitError(
                    json.message || "Something went wrong. Please try again."
                );
                setLoading(false);
                return;
            }

            setFormData({ name: "", email: "", subject: "", message: "" });
            setErrors({});
            setSuccess(true);
            setTimeout(() => setSuccess(false), 5000);
            console.log("Saved:", json.data);
        } catch (err) {
            console.error("Network error:", err);
            setSubmitError("Network error. Please check your connection.");
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
        // Clear individual field error as user types
        if (errors[name]) {
            setErrors((prev) => {
                const next = { ...prev };
                delete next[name];
                return next;
            });
        }
    };

    return (
        <Box
            sx={{
                bgcolor: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "20px",
                backdropFilter: "blur(16px)",
                p: { xs: 3, sm: 4, md: 5 },
                position: "relative",
                overflow: "hidden",
                transition: "all 0.3s ease",
                "&:hover": {
                    border: "1px solid rgba(255,255,255,0.1)",
                },
            }}
        >
            {/* Decorative corner accent */}
            <Box
                aria-hidden
                sx={{
                    position: "absolute",
                    top: 0,
                    right: 0,
                    width: 120,
                    height: 120,
                    background:
                        "radial-gradient(circle at top right, rgba(19,236,243,0.08) 0%, transparent 70%)",
                    pointerEvents: "none",
                }}
            />

            <Box sx={{ position: "relative", zIndex: 1 }}>
                <Typography
                    variant="h5"
                    component="h2"
                    fontWeight={700}
                    sx={{
                        mb: 0.5,
                        letterSpacing: "-0.01em",
                        fontSize: { xs: "1.25rem", sm: "1.4rem" },
                    }}
                >
                    Send Us a Message
                </Typography>
                <Typography
                    variant="body2"
                    sx={{
                        color: "text.secondary",
                        mb: 3.5,
                        lineHeight: 1.6,
                    }}
                >
                    Tell us about your project and we'll reply with next steps.
                </Typography>

                {/* Success alert */}
                <Collapse in={success}>
                    <Alert
                        icon={<SuccessIcon />}
                        severity="success"
                        sx={{
                            mb: 3,
                            borderRadius: "12px",
                            bgcolor: "rgba(24,163,74,0.1)",
                            color: "#4ade80",
                            border: "1px solid rgba(24,163,74,0.2)",
                            "& .MuiAlert-icon": { color: "#4ade80" },
                        }}
                    >
                        Your message has been sent successfully! We'll get back
                        to you soon.
                    </Alert>
                </Collapse>

                {/* Error alert */}
                <Collapse in={!!submitError}>
                    <Alert
                        severity="error"
                        sx={{
                            mb: 3,
                            borderRadius: "12px",
                            bgcolor: "rgba(255,114,101,0.1)",
                            color: "#ff7265",
                            border: "1px solid rgba(255,114,101,0.2)",
                            "& .MuiAlert-icon": { color: "#ff7265" },
                        }}
                    >
                        {submitError}
                    </Alert>
                </Collapse>

                <Box component="form" onSubmit={handleSubmit}>
                    <Stack spacing={2.5}>
                        {/* Name & Email row */}
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: { xs: "column", sm: "row" },
                                gap: 2.5,
                            }}
                        >
                            <TextField
                                size="small"
                                fullWidth
                                label="Your Name"
                                variant="outlined"
                                error={!!errors.name}
                                helperText={errors.name}
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                sx={inputSx}
                            />
                            <TextField
                                size="small"
                                fullWidth
                                label="Your Email"
                                type="email"
                                variant="outlined"
                                error={!!errors.email}
                                helperText={errors.email}
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                sx={inputSx}
                            />
                        </Box>

                        <TextField
                            size="small"
                            fullWidth
                            label="Subject"
                            name="subject"
                            variant="outlined"
                            value={formData.subject}
                            onChange={handleChange}
                            sx={inputSx}
                        />

                        <TextField
                            fullWidth
                            label="Your Message"
                            multiline
                            rows={5}
                            variant="outlined"
                            required
                            error={!!errors.message}
                            helperText={errors.message}
                            name="message"
                            value={formData.message}
                            onChange={handleChange}
                            sx={inputSx}
                        />

                        <Button
                            type="submit"
                            variant="contained"
                            disabled={loading}
                            endIcon={
                                loading ? (
                                    <CircularProgress
                                        size={18}
                                        color="inherit"
                                    />
                                ) : (
                                    <SendIcon sx={{ fontSize: "18px !important" }} />
                                )
                            }
                            sx={{
                                py: 1.4,
                                fontWeight: 700,
                                textTransform: "none",
                                fontSize: "0.95rem",
                                borderRadius: "12px",
                                background:
                                    "linear-gradient(135deg, #13ecf3 0%, #0bb8bf 100%)",
                                color: "#015355",
                                boxShadow:
                                    "0 4px 20px rgba(19,236,243,0.25)",
                                transition: "all 0.3s ease",
                                "&:hover": {
                                    background:
                                        "linear-gradient(135deg, #2cf0f7 0%, #13ecf3 100%)",
                                    boxShadow:
                                        "0 6px 28px rgba(19,236,243,0.35)",
                                    transform: "translateY(-1px)",
                                },
                                "&:active": {
                                    transform: "translateY(0px)",
                                },
                                "&.Mui-disabled": {
                                    background:
                                        "linear-gradient(135deg, #13ecf380 0%, #0bb8bf80 100%)",
                                    color: "#01535580",
                                },
                            }}
                        >
                            {loading ? "Sending..." : "Send Message"}
                        </Button>
                    </Stack>
                </Box>
            </Box>
        </Box>
    );
}
