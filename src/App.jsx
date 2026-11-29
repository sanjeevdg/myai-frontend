
import React, { useState, useEffect } from "react";

import {
    Box,
    Paper,
    Button,
    Typography,
    TextField,
    IconButton,
    Divider,
    List,
    ListItemButton,
    ListItemText,
    Avatar,
    Select,
    MenuItem,
    Tooltip
} from "@mui/material";

import axios from "axios";
import ReactMarkdown from "react-markdown";


//import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";

//import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";



import Prism from "prismjs";

import "prismjs/themes/prism-tomorrow.css";

// Language support
import "prismjs/components/prism-python";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-jsx";
import "prismjs/components/prism-json";
import "prismjs/components/prism-yaml";
import "prismjs/components/prism-markup";
import "prismjs/components/prism-css";
import "prismjs/components/prism-sql";

import remarkGfm from "remark-gfm";

import AddIcon from "@mui/icons-material/Add";
import SendIcon from "@mui/icons-material/Send";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import PsychologyOutlinedIcon from "@mui/icons-material/PsychologyOutlined";
import ChatOutlinedIcon from "@mui/icons-material/ChatOutlined";
import MenuIcon from "@mui/icons-material/Menu";

import { signOut } from "firebase/auth";
import { auth } from "./firebase";
import LogoutIcon from "@mui/icons-material/Logout";

import DeleteOutlineIcon from "@mui/icons-material/DeleteOutlined";




export default function App() {


const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

const [message, setMessage] = useState("");

const [provider, setProvider] = useState("gemini");

const [selectedModel, setSelectedModel] = useState(
    "gemini-3.5-flash-lite"
);

const [conversations, setConversations] = useState([]);

const [messages, setMessages] = useState([]);
const [loading, setLoading] = useState(false);
const [error, setError] = useState("");


const [profile, setProfile] = useState(null);
const [profileLoading, setProfileLoading] = useState(true);


const [conversationId, setConversationId] = useState(null);

const availableModels = {
    gemini: [
        {
            id: "gemini-3.5-flash-lite",
            name: "Gemini 3.5 Flash Lite"
        }
    ],

    groq: [
        {
            id: "openai/gpt-oss-120b",
            name: "GPT OSS 120B"
        }
    ],

    openrouter: [
        {
            id: "openrouter/auto",
            name: "Auto (Automatic Routing)"
        }
    ],

    ollama: [
        {
            id: "llama3.2",
            name: "Llama 3.2"
        }
    ]
};


const loadConversations = async () => {
    try {
        const token = await auth.currentUser.getIdToken();

        const response = await axios.get(
            `${API_BASE_URL}/api/conversations`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        setConversations(response.data);

    } catch (error) {
        console.error("Conversation loading failed:", error);
    }
};

const handleSelectConversation = async (chat) => {

    try {
        setLoading(true);
        setError("");

        const token = await auth.currentUser.getIdToken();

        const response = await axios.get(
            `${API_BASE_URL}/api/conversations/${chat.id}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        setConversationId(response.data.id);

        setMessages(
            response.data.messages.map(msg => ({
                role: msg.role,
                content: msg.content
            }))
        );

        setMessage("");
        const savedProvider = response.data.provider;

            setProvider(savedProvider);

            const models = availableModels[savedProvider] || availableModels.gemini;

            setSelectedModel(
                response.data.model || models[0].id
            );

    } catch (error) {

        console.error("Conversation loading failed:", error);

        setError(
            error.response?.data?.detail ||
            "Unable to load conversation."
        );

    } finally {
        setLoading(false);
    }
};






const handleDeleteConversation = async (chatId) => {

    try {
        const token = await auth.currentUser.getIdToken();

        await axios.delete(
            `${API_BASE_URL}/api/conversations/${chatId}`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        );

        // If the deleted conversation is currently open,
        // reset the chat window.
        if (conversationId === chatId) {
            setConversationId(null);
            setMessages([]);
            setMessage("");
            setError("");
        }

        await loadConversations();

    } catch (error) {

        console.error("Conversation deletion failed:", error);

        setError(
            error.response?.data?.detail ||
            "Unable to delete conversation."
        );
    }
};












useEffect(() => {

    const loadProfile = async () => {

        try {

            const token = await auth.currentUser.getIdToken();

            const response = await axios.get(
                "${API_BASE_URL}/api/me",
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setProfile(response.data);

        } catch (error) {

            console.error("Profile loading failed:", error);

        } finally {

            setProfileLoading(false);

        }
    };

    if (auth.currentUser) {
        loadProfile();
        loadConversations();
    }

}, []);


const handleNewChat = () => {
    setMessage("");
    setMessages([]);
    setError("");
    setConversationId(null);
};

    const handleSend = async () => {

        if (!message.trim() || loading) return;

        const userMessage = {
            role: "user",
            content: message.trim()
        };

        const updatedMessages = [...messages, userMessage];

        setMessages(updatedMessages);
        setMessage("");
        setError("");
        setLoading(true);

        try {

            const token = await auth.currentUser.getIdToken();
            console.log("Firebase user:", auth.currentUser?.email);
            console.log("Token available:", !!token);
            const response = await axios.post(
                "${API_BASE_URL}/api/chat",
                {
                    provider: provider,
                    model: selectedModel,
                    conversation_id: conversationId,
                    messages: updatedMessages,
                    temperature: 0.7,
                    max_output_tokens: 2048
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );
            console.log(
        "RAW GEMINI RESPONSE:",
        JSON.stringify(response.data.content)
    );
            setMessages([
                ...updatedMessages,
                {
                    role: "assistant",
                    content: response.data.content
                }
            ]);
            setConversationId(response.data.conversation_id);
            await loadConversations();
        } catch (err) {

            console.error("Chat request failed:", err);

            setError(
                err.response?.data?.detail ||
                err.message ||
                "Unable to connect to MyAI backend."
            );

        } finally {

            setLoading(false);

        }
    };



const handleLogout = async () => {
    try {
        await signOut(auth);
    } catch (error) {
        console.error("Logout error:", error);
    }
};










    return (
        <Box
            sx={{
                display: "flex",                
                minWidth: "100% !important",
                maxWidth: "100% !important",
                width: "100% !important",
                height: "100dvh",
                overflow: "hidden",
                bgcolor: "#f8f9fc",
                color: "#202124"
            }}
        >

            {/* LEFT SIDEBAR */}

            <Box
                sx={{
                    width: 260,
                    minWidth: 260,
                    bgcolor: "#f0f2f7",
                    display: "flex",
                    flexDirection: "column",
                    p: 2,
                    borderRight: "1px solid #e0e3eb"
                }}
            >

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        mb: 3
                    }}
                >
                    <Avatar
                        sx={{
                            bgcolor: "#5267d9",
                            width: 38,
                            height: 38
                        }}
                    >
                        <PsychologyOutlinedIcon />
                    </Avatar>

                    <Typography variant="h6" fontWeight={700}>
                        MyAI
                    </Typography>
                </Box>

                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleNewChat}
                    sx={{
                        textTransform: "none",
                        borderRadius: 2,
                        bgcolor: "#5267d9",
                        mb: 3,
                        py: 1.2
                    }}
                >
                    New Chat
                </Button>

                <Typography
                    variant="caption"
                    color="text.secondary"
                    fontWeight={700}
                    sx={{ mb: 1, pl: 1 }}
                >
                    RECENT CHATS
                </Typography>

                <List dense>
                    {conversations.map((chat) => (
                            <Box
                                key={chat.id}
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    borderRadius: 2,
                                    bgcolor: conversationId === chat.id
                                        ? "#e0e5fa"
                                        : "transparent",
                                    "&:hover": {
                                        bgcolor: "#e5e9f3"
                                    }
                                }}
                            >

                                <ListItemButton
                                    selected={conversationId === chat.id}
                                    onClick={() => handleSelectConversation(chat)}
                                    sx={{
                                        borderRadius: 2,
                                        flex: 1,
                                        minWidth: 0,
                                        "&.Mui-selected": {
                                            bgcolor: "transparent"
                                        }
                                    }}
                                >

                                    <ChatOutlinedIcon
                                        sx={{
                                            mr: 1.5,
                                            fontSize: 19,
                                            color: "#777"
                                        }}
                                    />

                                    <ListItemText
                                        primary={chat.title}
                                        slotProps={{
                                            primary: {
                                                sx: {
                                                    fontSize: 13,
                                                    overflow: "hidden",
                                                    textOverflow: "ellipsis",
                                                    whiteSpace: "nowrap"
                                                }
                                            }
                                        }}
                                    />

                                </ListItemButton>

                                <IconButton
                                    size="small"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteConversation(chat.id);
                                    }}
                                    sx={{
                                        mr: 0.5,
                                        color: "#888",
                                        "&:hover": {
                                            color: "#d32f2f",
                                            bgcolor: "#fce8e8"
                                        }
                                    }}
                                >
                                    <DeleteOutlineIcon fontSize="small" />
                                </IconButton>

                            </Box>
                        ))}
                </List>

                <Box sx={{ flexGrow: 1 }} />


                {/* USER PROFILE */}

                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1.5,
                        p: 1,
                        mb: 1,
                        borderRadius: 2,
                        bgcolor: "#e5e9f3"
                    }}
                >

                    <Avatar
                        src={profile?.photo_url || undefined}
                        sx={{
                            width: 42,
                            height: 42,
                            bgcolor: "#5267d9"
                        }}
                    >
                        {profile?.display_name?.charAt(0) ||
                            profile?.email?.charAt(0) || "U"}
                    </Avatar>

                    <Box sx={{ minWidth: 0, flex: 1 }}>

                        <Typography
                            variant="body2"
                            fontWeight={700}
                            noWrap
                        >
                            {profileLoading
                                ? "Loading profile..."
                                : profile?.display_name || "My Account"}
                        </Typography>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                                display: "block",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                whiteSpace: "nowrap"
                            }}
                        >
                            {profile?.email || ""}
                        </Typography>

                        {profile?.provider && (
                            <Typography
                                variant="caption"
                                color="text.secondary"
                            >
                                {profile.provider === "google.com"
                                    ? "Google"
                                    : profile.provider === "github.com"
                                    ? "GitHub"
                                    : profile.provider}
                            </Typography>
                        )}

                    </Box>

                </Box>


                
                <Divider sx={{ mb: 1 }} />

                <ListItemButton sx={{ borderRadius: 2 }}>
                    <SettingsOutlinedIcon sx={{ mr: 1.5 }} />
                    <ListItemText
                        primary="Settings"
                         slotProps={{
                            primary: {
                                sx: {
                                    fontSize: 14
                                }
                            }
                        }}
                    />
                </ListItemButton>

                <ListItemButton
                    onClick={handleLogout}
                    sx={{ borderRadius: 2 }}
                >
                    <LogoutIcon sx={{ mr: 1.5 }} />

                    <ListItemText
                        primary="Logout"
                        slotProps={{
                            primary: {
                                sx: {
                                    fontSize: 14
                                }
                            }
                        }}
                    />
                </ListItemButton>

            </Box>

            {/* MAIN WORKSPACE */}

            <Box
                sx={{
                    flex: 1,
                    minWidth: 0,
                    display: "flex",
                    flexDirection: "column",
                    height: "100%"
                }}
            >

                {/* TOP BAR */}

                <Box
                    sx={{
                        height: 65,
                        minHeight: 65,
                        px: 3,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        borderBottom: "1px solid #e5e7eb",
                        bgcolor: "#ffffff"
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1
                        }}
                    >
                        <Tooltip title="MyAI">
                            <IconButton>
                                <MenuIcon />
                            </IconButton>
                        </Tooltip>

                        <Typography fontWeight={600}>
                             {conversations.find(c => c.id === conversationId)?.title
                                                    || "New Conversation"}
                        </Typography>
                    </Box>

                   <Box sx={{ display: "flex", gap: 1.5 }}>

                        {/* PROVIDER SELECT */}

                        <Select
                            size="small"
                            value={provider}
                            onChange={(e) => {
                                const newProvider = e.target.value;

                                setProvider(newProvider);

                                setSelectedModel(
                                    availableModels[newProvider][0].id
                                );
                            }}
                            sx={{
                                minWidth: 135,
                                borderRadius: 2,
                                bgcolor: "#fff"
                            }}
                        >
                            <MenuItem value="gemini">Gemini</MenuItem>
                            <MenuItem value="groq">Groq</MenuItem>
                            <MenuItem value="openrouter">OpenRouter</MenuItem>
                            <MenuItem value="ollama">Ollama</MenuItem>
                        </Select>


                        {/* MODEL SELECT */}

                        <Select
                            size="small"
                            value={selectedModel}
                            onChange={(e) => setSelectedModel(e.target.value)}
                            sx={{
                                minWidth: 220,
                                borderRadius: 2,
                                bgcolor: "#fff"
                            }}
                        >
                            {availableModels[provider].map((item) => (
                                <MenuItem key={item.id} value={item.id}>
                                    {item.name}
                                </MenuItem>
                            ))}
                        </Select>

                    </Box>
                </Box>

                {/* CHAT MESSAGE AREA */}

                
{/* CHAT MESSAGE AREA */}

<Box
    sx={{
        flex: 1,
        minHeight: 0,
        overflow: "auto",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        px: 3,
        py: 3
    }}
>

    <Box sx={{ width: "100%", maxWidth: "none" }}>

        {messages.length === 0 && (
            <Box
                sx={{
                    textAlign: "center",
                    mt: 8
                }}
            >
                <Avatar
                    sx={{
                        width: 64,
                        height: 64,
                        bgcolor: "#5267d9",
                        mx: "auto",
                        mb: 3
                    }}
                >
                    <PsychologyOutlinedIcon sx={{ fontSize: 38 }} />
                </Avatar>

                <Typography variant="h4" fontWeight={700} mb={1}>
                    What can I help you with?
                </Typography>

                <Typography color="text.secondary">
                    Welcome to MyAI. Your personal AI workspace.
                </Typography>
            </Box>
        )}

        {messages.map((msg, index) => (

            <Box
                key={index}
                sx={{
                    display: "flex",
                    justifyContent:
                        msg.role === "user" ? "flex-end" : "flex-start",
                    mb: 3
                }}
            >

                <Box
                    sx={{
                        maxWidth: "90%",
                        p: 2,
                        borderRadius: 3,
                        bgcolor:
                            msg.role === "user" ? "#5267d9" : "#ffffff",
                        color:
                            msg.role === "user" ? "#ffffff" : "#202124",
                        border:
                            msg.role === "assistant"
                                ? "1px solid #e0e3eb"
                                : "none",
                       overflowWrap: "anywhere",
                       textAlign: "left",

                        "& p, & h1, & h2, & h3, & ul, & ol, & li": {
                            textAlign: "left"
                        },
                    }}
                >
                    <Typography
                        variant="caption"
                        sx={{
                            display: "block",
                            fontWeight: 700,
                            mb: 0.8,
                            opacity: 0.75
                        }}
                    >
                        {msg.role === "user" ? "You" : "MyAI"}
                    </Typography>

                    



                                    <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                        h1: ({ children }) => (
                            <Typography variant="h4" gutterBottom>
                                {children}
                            </Typography>
                        ),

                        h2: ({ children }) => (
                            <Typography variant="h5" gutterBottom>
                                {children}
                            </Typography>
                        ),

                        h3: ({ children }) => (
                            <Typography variant="h6" gutterBottom>
                                {children}
                            </Typography>
                        ),

                        p: ({ children }) => (
                            <Typography
                                variant="body1"
                                sx={{ mb: 1.5, lineHeight: 1.7 }}
                            >
                                {children}
                            </Typography>
                        ),

                        strong: ({ children }) => (
                            <Box component="strong" sx={{ fontWeight: 700 }}>
                                {children}
                            </Box>
                        ),

                        em: ({ children }) => (
                            <Box component="em" sx={{ fontStyle: "italic" }}>
                                {children}
                            </Box>
                        ),

                        hr: () => (
                            <Divider sx={{ my: 2 }} />
                        ),
                        ul: ({ children }) => (
                                <Box
                                    component="ul"
                                    sx={{
                                        pl: 3,
                                        mb: 2,
                                        mt: 1,
                                        "& li": {
                                            mb: 0.7,
                                            lineHeight: 1.7
                                        }
                                    }}
                                >
                                    {children}
                                </Box>
                            ),

                            ol: ({ children }) => (
                                <Box
                                    component="ol"
                                    sx={{
                                        pl: 3,
                                        mb: 2,
                                        mt: 1,
                                        "& li": {
                                            mb: 0.7,
                                            lineHeight: 1.7
                                        }
                                    }}
                                >
                                    {children}
                                </Box>
                            ),
                            table: ({ children }) => (
                                <Box
                                    sx={{
                                        width: "100%",
                                        overflowX: "auto",
                                        my: 2,
                                        border: "1px solid #e0e3eb",
                                        borderRadius: 2
                                    }}
                                >
                                    <Box
                                        component="table"
                                        sx={{
                                            width: "100%",
                                            borderCollapse: "collapse",
                                            fontSize: 14,
                                            textAlign: "left",

                                            "& th": {
                                                backgroundColor: "#f0f2f8",
                                                color: "#202124",
                                                fontWeight: 700,
                                                padding: "12px 16px",
                                                borderBottom: "2px solid #d5d9e2",
                                                textAlign: "left",
                                                whiteSpace: "nowrap"
                                            },

                                            "& td": {
                                                padding: "11px 16px",
                                                borderBottom: "1px solid #e0e3eb",
                                                color: "#333333",
                                                textAlign: "left",
                                                verticalAlign: "top"
                                            },

                                            "& tbody tr:last-child td": {
                                                borderBottom: "none"
                                            },

                                            "& tbody tr:hover": {
                                                backgroundColor: "#f8f9fc"
                                            }
                                        }}
                                    >
                                        {children}
                                    </Box>
                                </Box>
                            ),

                            thead: ({ children }) => (
                                <Box component="thead">
                                    {children}
                                </Box>
                            ),

                            tbody: ({ children }) => (
                                <Box component="tbody">
                                    {children}
                                </Box>
                            ),

                            tr: ({ children }) => (
                                <Box component="tr">
                                    {children}
                                </Box>
                            ),

                            th: ({ children }) => (
                                <Box component="th">
                                    {children}
                                </Box>
                            ),

                            td: ({ children }) => (
                                <Box component="td">
                                    {children}
                                </Box>
                            ),
                            a: ({ href, children }) => (
                                <Box
                                    component="a"
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    sx={{
                                        color: "#5267d9",
                                        textDecoration: "none",
                                        fontWeight: 500,
                                        cursor: "pointer",

                                        "&:hover": {
                                            textDecoration: "underline",
                                            color: "#3549b5"
                                        }
                                    }}
                                >
                                    {children}
                                </Box>
                            ),
                            pre: ({ children }) => {

                                const codeElement = React.Children.toArray(children)[0];

                                const className = codeElement?.props?.className || "";

                                const match = /language-([\w-]+)/.exec(className);

                                let language = match ? match[1].toLowerCase() : "";

                                // Handle common language aliases.
                                const aliases = {
                                    js: "javascript",
                                    py: "python",
                                    html: "markup",
                                    xml: "markup",
                                    yml: "yaml"
                                };

                                language = aliases[language] || language;

                                const code = String(codeElement?.props?.children || "")
                                    .replace(/\n$/, "");

                                const grammar = Prism.languages[language];

                                const highlightedCode = grammar
                                    ? Prism.highlight(code, grammar, language)
                                    : Prism.util.encode(code);

                                return (
                                    <Box
                                        component="pre"
                                        sx={{
                                            display: "block",
                                            width: "100%",
                                            boxSizing: "border-box",
                                            p: 2,
                                            my: 2,
                                            backgroundColor: "#282c34",
                                            borderRadius: 2,
                                            fontFamily: "monospace",
                                            fontSize: "13px",
                                            lineHeight: 1.6,
                                            textAlign: "left",
                                            direction: "ltr",
                                            whiteSpace: "pre",
                                            overflowX: "auto",
                                            overflowY: "visible",
                                            height: "auto",
                                            maxHeight: "none"
                                        }}
                                    >
                                        <Box
                                            component="code"
                                            className={`language-${language}`}
                                            sx={{
                                                display: "block",
                                                fontFamily: "inherit",
                                                fontSize: "inherit",
                                                textAlign: "left",
                                                whiteSpace: "pre"
                                            }}
                                            dangerouslySetInnerHTML={{
                                                __html: highlightedCode
                                            }}
                                        />
                                    </Box>
                                );
                            },

                            code: ({ className, children }) => (
                                <Box
                                    component="code"
                                    className={className}
                                    sx={{
                                        backgroundColor: className ? "transparent" : "action.hover",
                                        px: className ? 0 : 0.7,
                                        py: className ? 0 : 0.2,
                                        borderRadius: 1,
                                        fontSize: "0.9em",
                                        fontFamily: "monospace"
                                    }}
                                >
                                    {children}
                                </Box>
                            ),
                    }}
                >
                    {msg.content}
                </ReactMarkdown>


                </Box>

            </Box>

        ))}

        {loading && (
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
                <PsychologyOutlinedIcon sx={{ color: "#5267d9" }} />
                <Typography color="text.secondary">
                    MyAI is thinking...
                </Typography>
            </Box>
        )}

        {error && (
            <Box
                sx={{
                    p: 2,
                    mb: 2,
                    borderRadius: 2,
                    bgcolor: "#fff0f0",
                    color: "#b42318",
                    border: "1px solid #f5c2c2"
                }}
            >
                <Typography variant="subtitle2">
                    Unable to generate a response
                </Typography>

                <Typography variant="body2">
                    {error}
                </Typography>
            </Box>
        )}

    </Box>

</Box>


                {/* BOTTOM MESSAGE COMPOSER */}

                <Box
                    sx={{
                        width: "100%",
                        px: 3,
                        pb: 2.5,
                        pt: 1,
                        display: "flex",
                        justifyContent: "center",
                        bgcolor: "#f8f9fc"
                    }}
                >
                    <Box
                        sx={{
                            width: "100%",
                            maxWidth: "none"
                        }}
                    >
                        <Box
                            sx={{
                                p: 2,
                                border: "1px solid #dfe2ea",
                                borderRadius: 3,
                                bgcolor: "#ffffff",
                                boxShadow: "0 2px 8px rgba(0,0,0,0.04)"
                            }}
                        >
                            <TextField
                                fullWidth
                                multiline
                                maxRows={6}
                                placeholder="Ask MyAI anything..."
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                onKeyDown={(e) => {
                                    if (
                                        e.key === "Enter" &&
                                        !e.shiftKey
                                    ) {
                                        e.preventDefault();
                                        handleSend();
                                    }
                                }}
                                variant="standard"
                                slotProps={{
                                    input: {
                                        disableUnderline: true
                                    }
                                }}
                            />

                            <Box
                                sx={{
                                    display: "flex",
                                    justifyContent: "space-between",
                                    alignItems: "center",
                                    mt: 2
                                }}
                            >
                                <Typography
                                    variant="caption"
                                    color="text.secondary"
                                >
                                    Shift + Enter for a new line
                                </Typography>

                                <IconButton
                                    onClick={handleSend}
                                    disabled={!message.trim() || loading}
                                    sx={{
                                        marginRight: 5,
                                        alignItems: "center",
                                        justifyContent: "center",
                                        bgcolor: "#5267d9",
                                        color: "#fff",
                                        "&:hover": {
                                            bgcolor: "#4054bd"
                                        },
                                        "&.Mui-disabled": {
                                            bgcolor: "#e5e7eb"
                                        }
                                    }}
                                >
                                    <SendIcon />
                                </IconButton>
                            </Box>
                        </Box>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{
                                display: "block",
                                textAlign: "center",
                                mt: 1
                            }}
                        >
                            MyAI is under development.
                        </Typography>
                    </Box>
                </Box>

            </Box>
        </Box>
        
    );
}
