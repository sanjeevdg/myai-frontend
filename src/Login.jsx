
import React, { useState, useEffect } from "react";

import {
    Box,
    Button,
    Typography,
    Avatar,
    CircularProgress,
    Alert,
    TextField,
    Divider
} from "@mui/material";

import PsychologyOutlinedIcon from "@mui/icons-material/PsychologyOutlined";
import GoogleIcon from "@mui/icons-material/Google";

import { signInWithGoogle, signInWithGithub } from "./auth";

import GitHubIcon from "@mui/icons-material/GitHub";


export default function Login() {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

   

    // Google Sign-In
    const handleGoogleLogin = async () => {

        try {
            setLoading(true);
            setError("");

            await signInWithGoogle();

        } catch (err) {

            console.error("Google Sign-In error:", err);
            setError(err.message || "Google Sign-In failed.");

        } finally {
            setLoading(false);
        }
    };

    const handleGithubLogin = async () => {

    try {

        setLoading(true);
        setError("");

        await signInWithGithub();

    } catch (err) {

        console.error("GitHub Sign-In error:", err);

        setError(
            err.message || "GitHub Sign-In failed."
        );

    } finally {

        setLoading(false);

    }
};

    return (

        <Box
            sx={{
                width: "100%",
                minHeight: "100dvh",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                bgcolor: "#f8f9fc",
                p: 2
            }}
        >

            <Box
                sx={{
                    width: "100%",
                    maxWidth: 420,
                    bgcolor: "#ffffff",
                    borderRadius: 3,
                    p: 5,
                    boxShadow: "0 4px 25px rgba(0,0,0,0.08)",
                    textAlign: "center"
                }}
            >

                <Avatar
                    sx={{
                        bgcolor: "#5267d9",
                        width: 65,
                        height: 65,
                        mx: "auto",
                        mb: 2
                    }}
                >
                    <PsychologyOutlinedIcon sx={{ fontSize: 38 }} />
                </Avatar>

                <Typography variant="h4" fontWeight={700}>
                    MyAI
                </Typography>

                <Typography
                    color="text.secondary"
                    sx={{ mt: 1, mb: 4 }}
                >
                    Your personal AI workspace
                </Typography>

                <Typography variant="h6" fontWeight={600} mb={1}>
                    Welcome back
                </Typography>

                <Typography
                    color="text.secondary"
                    variant="body2"
                    mb={3}
                >
                    Sign in to continue to MyAI
                </Typography>

                {error && (
                    <Alert severity="error" sx={{ mb: 2, textAlign: "left" }}>
                        {error}
                    </Alert>
                )}

                {/* GOOGLE SIGN-IN */}

                <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<GoogleIcon />}
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    sx={{
                        py: 1.4,
                        textTransform: "none",
                        fontSize: 15,
                        borderRadius: 2,
                        color: "#333",
                        borderColor: "#d5d8df"
                    }}
                >
                    Continue with Google
                </Button>

                <Divider sx={{ my: 3 }}>
                    <Typography variant="caption" color="text.secondary">
                        OR
                    </Typography>
                </Divider>

                      <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<GitHubIcon />}
                            onClick={handleGithubLogin}
                            disabled={loading}
                            sx={{
                                py: 1.4,
                                textTransform: "none",
                                fontSize: 15,
                                borderRadius: 2,
                                color: "#333",
                                borderColor: "#d5d8df"
                            }}
                        >
                            {loading ? (
                                <CircularProgress size={22} />
                            ) : (
                                "Continue with GitHub"
                            )}
                        </Button>








                </Box>
        </Box>
    );
}

