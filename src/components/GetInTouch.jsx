import React from "react";
import {
    Typography,
    Stack,
    Box,
} from "@mui/material";
import {
    EmailRounded,
    LocalPhoneRounded,
    PlaceRounded,
} from "@mui/icons-material";

const contactItems = [
    {
        icon: <EmailRounded />,
        label: "Email Us",
        value: "info@example.com",
        color: "#13ecf3",
    },
    {
        icon: <LocalPhoneRounded />,
        label: "Call Us",
        value: "(123) 456-7890",
        color: "#966fb3",
    },
    {
        icon: <PlaceRounded />,
        label: "Visit Us",
        value: "123 Main St, Anytown, USA",
        color: "#2563eb",
    },
];

export default function GetInTouch() {
    return (
        <Box
            sx={{
                bgcolor: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: "20px",
                backdropFilter: "blur(16px)",
                p: { xs: 3, sm: 4 },
                height: "100%",
                transition: "all 0.3s ease",
                "&:hover": {
                    border: "1px solid rgba(255,255,255,0.1)",
                },
            }}
        >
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
                Contact Information
            </Typography>
            <Typography
                variant="body2"
                sx={{ color: "text.secondary", mb: 3, lineHeight: 1.6 }}
            >
                Reach out through any of the channels below.
            </Typography>

            {/* Contact cards */}
            <Stack spacing={2}>
                {contactItems.map((item, idx) => (
                    <Box
                        key={idx}
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 2,
                            p: 2,
                            borderRadius: "14px",
                            bgcolor: "rgba(255,255,255,0.03)",
                            border: "1px solid rgba(255,255,255,0.04)",
                            transition: "all 0.3s ease",
                            cursor: "default",
                            "&:hover": {
                                bgcolor: "rgba(255,255,255,0.06)",
                                border: `1px solid ${item.color}25`,
                                transform: "translateX(6px)",
                            },
                        }}
                    >
                        <Box
                            sx={{
                                width: 44,
                                height: 44,
                                borderRadius: "12px",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                background: `linear-gradient(135deg, ${item.color}20, ${item.color}08)`,
                                border: `1px solid ${item.color}15`,
                                color: item.color,
                                flexShrink: 0,
                            }}
                        >
                            {item.icon}
                        </Box>
                        <Box>
                            <Typography
                                variant="caption"
                                sx={{
                                    color: "text.secondary",
                                    fontSize: "0.7rem",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.08em",
                                    fontWeight: 600,
                                }}
                            >
                                {item.label}
                            </Typography>
                            <Typography
                                variant="body2"
                                fontWeight={500}
                                sx={{ mt: 0.2 }}
                            >
                                {item.value}
                            </Typography>
                        </Box>
                    </Box>
                ))}
            </Stack>

        </Box>
    );
}
