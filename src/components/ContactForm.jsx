import React from "react";
import {
    Grid,
    TextField,
    Button,
    Typography,
    Stack,
    Box,
} from "@mui/material";

import { z } from "zod";
const contactSchema = z.object({
    name: z.string().min(2, "Name is too short"),
    email: z.string().email("Invalid email address"),
    subject: z.string(),
    message: z.string().min(10, "Please write at least 10 characters"),
});

const API_URL = import.meta.env.VITE_API_URL;

export default function ContactForm() {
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
    );
}
