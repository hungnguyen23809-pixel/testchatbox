import { useState, useEffect, useCallback } from 'react';
import { chatService } from '../services/api';

export const useChat = (user) => {
    const [sessions, setSessions] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    // Fetch all sessions on mount
    useEffect(() => {
        if (user) {
            loadSessions();
        }
    }, [user]);

    // Fetch messages when current session changes
    useEffect(() => {
        if (currentSessionId) {
            loadSessionHistory(currentSessionId);
        } else {
            setMessages([]);
        }
    }, [currentSessionId]);

    const loadSessions = async () => {
        try {
            const data = await chatService.getUserSessions();
            setSessions(data);
        } catch (err) {
            setError("Failed to load sessions");
            console.error(err);
        }
    };

    const loadSessionHistory = async (sessionId) => {
        setLoading(true);
        try {
            const history = await chatService.getSessionHistory(sessionId);
            setMessages(history);
        } catch (err) {
            setError("Failed to load history");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const createNewSession = useCallback(async (firstMessage = null) => {
        setMessages([]);
        setCurrentSessionId(null);
        // If we have a message, we'll create the session when sending it
        if (!firstMessage) {
            // Just clear the UI state for a fresh start
            return null;
        }
    }, []);

    const sendMessage = async (content) => {
        if (!content.trim()) return;

        // Optimistic User Message
        const tempUserMessage = {
            role: 'USER',
            message: content,
            timestamp: new Date().toISOString()
        };

        setMessages(prev => [...prev, tempUserMessage]);
        setLoading(true);
        setError(null);

        try {
            // If no session exists, it will be created by the backend (or we handle it)
            // For this implementation, we pass currentSessionId (which might be null)

            const response = await chatService.sendMessage(content, currentSessionId);

            // If a new session was created implicitly, update state
            if (response.sessionId && response.sessionId !== currentSessionId) {
                setCurrentSessionId(response.sessionId);
                await loadSessions(); // Refresh list to show new session
            }

            const aiMessage = {
                role: 'ASSISTANT',
                message: response.message,
                timestamp: response.timestamp || new Date().toISOString(),
                confidenceScore: response.confidenceScore,
                sourceDocuments: response.sourceDocuments
            };

            setMessages(prev => [...prev, aiMessage]);

            // Update the session's last message time & excerpt in the list
            if (currentSessionId) {
                setSessions(prev => prev.map(s =>
                    s.id === currentSessionId
                        ? { ...s, lastMessageTime: new Date().toISOString() }
                        : s
                ).sort((a, b) => new Date(b.lastMessageTime) - new Date(a.lastMessageTime)));
            }

        } catch (err) {
            setError("Failed to send message");
            // Optionally remove the optimistic message or show error state
            console.error(err);

            setMessages(prev => [...prev, {
                role: 'ASSISTANT',
                message: "I'm sorry, I encountered an error while processing your request. Please try again.",
                timestamp: new Date().toISOString(),
                isError: true
            }]);
        } finally {
            setLoading(false);
        }
    };

    const deleteSession = async (sessionId) => {
        try {
            await chatService.deleteSession(sessionId);
            setSessions(prev => prev.filter(s => s.id !== sessionId));
            if (currentSessionId === sessionId) {
                setCurrentSessionId(null);
                setMessages([]);
            }
        } catch (err) {
            setError("Failed to delete session");
        }
    };

    return {
        sessions,
        currentSessionId,
        messages,
        loading,
        error,
        setCurrentSessionId,
        sendMessage,
        createNewSession,
        deleteSession,
        refreshSessions: loadSessions
    };
};
