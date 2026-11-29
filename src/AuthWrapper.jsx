
import React, { useEffect, useState } from "react";

import { onAuthStateChanged } from "firebase/auth";

import { auth } from "./firebase";

import Login from "./Login";
import App from "./App";

import {
    Box,
    CircularProgress,
    Typography
} from "@mui/material";

export default function AuthWrapper() {

    const [user, setUser] = useState(null);
    const [checkingAuth, setCheckingAuth] = useState(true);

    useEffect(() => {

        const unsubscribe = onAuthStateChanged(
            auth,
            (currentUser) => {

                setUser(currentUser);
                setCheckingAuth(false);

            }
        );

        return () => unsubscribe();

    }, []);

    if (checkingAuth) {

        return (
            <Box
                sx={{
                    height: "100dvh",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 2
                }}
            >
                <CircularProgress />

                <Typography color="text.secondary">
                    Loading MyAI...
                </Typography>
            </Box>
        );

    }

    return user ? <App /> : <Login />;
}

