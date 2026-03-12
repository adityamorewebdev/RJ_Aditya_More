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

import { z } from "zod";
const contactSchema = z.object({
    name: z.string().min(2, "Name is too short"),
    email: z.string().email("Invalid email address"),
    subject: z.string(),
    message: z.string().min(10, "Please write at least 10 characters"),
});

const API_URL = import.meta.env.VITE_API_URL;

export default function CompactContactForm() {
    const navigate = useNavigate();
    const [errors, setErrors] = React.useState({});
    const [formData, setFormData] = React.useState({
        name: "",
        email: "",
        subject: "",
        message: ""
    });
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

        setFormData({ ...formData, [event.target.name]: event.target.value });

        if (!result.success) {
            const fieldErrors = result.error.flatten().fieldErrors;
            setErrors(Object.fromEntries(
                Object.entries(fieldErrors).map(([key, val]) => [key, val[0]])
            ));
            return;
        }

        try {
            const response = await fetch(`${API_URL}/api/contacts`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(result.data),
            });

            const json = await response.json();

            if (!response.ok) {
                console.error("Server error:", json.message);
                return;
            }

            setFormData({ name: "", email: "", subject: "", message: "" });
            setErrors({});
            console.log("Saved:", json.data);

        } catch (err) {
            console.error("Network error:", err);
        }
    };
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };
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

                        {/* LEFT SIDE: Get in Touch */}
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
                                onSubmit={handleSubmit}
                            >
                                <Typography variant="h6" fontWeight="700" sx={{ mb: 3 }}>
                                    Send a Message
                                </Typography>

                                <Stack spacing={2}>
                                    <TextField
                                        size="small"
                                        fullWidth
                                        label="Name"
                                        variant="outlined"
                                        error={!!errors.name}
                                        helperText={errors.name}
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required />
                                    <TextField
                                        size="small"
                                        fullWidth
                                        label="Email"
                                        type="email"
                                        variant="outlined"
                                        error={!!errors.email}
                                        helperText={errors.email}
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required />
                                    <TextField
                                        size="small"
                                        fullWidth
                                        label="Subject"
                                        name="subject"
                                        variant="outlined"
                                        value={formData.subject}
                                        onChange={handleChange}
                                    />
                                    <TextField
                                        size="small"
                                        fullWidth
                                        label="Message"
                                        multiline
                                        rows={3}
                                        variant="outlined"
                                        required
                                        error={!!errors.message}
                                        helperText={errors.message}
                                        name="message"
                                        value={formData.message}
                                        onChange={handleChange}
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