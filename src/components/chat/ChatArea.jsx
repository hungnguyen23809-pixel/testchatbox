import React, { useRef, useEffect, useState, useCallback } from 'react';
import MessageBubble from './MessageBubble';
import MessageInput from './MessageInput';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, FileText, LayoutDashboard, Terminal, ArrowDown, Sparkles } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

const ChatArea = ({
    messages,
    onSendMessage,
    loading,
    isNewSession,
    onViewSource
}) => {
    const messagesEndRef = useRef(null);
    const scrollContainerRef = useRef(null);
    const { user } = useAuth();
    const [showScrollButton, setShowScrollButton] = useState(false);
    const [userScrolled, setUserScrolled] = useState(false);

    const scrollToBottom = useCallback((behavior = 'smooth') => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior });
        }
        setUserScrolled(false);
    }, []);

    // Handle scroll events to show/hide scroll button
    const handleScroll = useCallback(() => {
        if (!scrollContainerRef.current) return;

        const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
        const distanceFromBottom = scrollHeight - scrollTop - clientHeight;

        // Show button if more than 200px from bottom
        setShowScrollButton(distanceFromBottom > 200);

        // Mark as user scrolled if they scroll up
        if (distanceFromBottom > 100) {
            setUserScrolled(true);
        }
    }, []);

    // Auto-scroll on new messages (only if user hasn't scrolled up)
    useEffect(() => {
        if (!userScrolled) {
            scrollToBottom();
        }
    }, [messages, loading, userScrolled, scrollToBottom]);

    // Initial scroll to bottom
    useEffect(() => {
        scrollToBottom('auto');
    }, []);

    const suggestedPrompts = [
        { text: "Tóm tắt các ý chính", icon: <FileText size={18} />, color: "from-blue-500 to-blue-600" },
        { text: "Phân tích rủi ro chính", icon: <Terminal size={18} />, color: "from-amber-500 to-orange-500" },
        { text: "Trích xuất số liệu quan trọng", icon: <LayoutDashboard size={18} />, color: "from-emerald-500 to-green-600" },
        { text: "Giải thích chi tiết hơn", icon: <Sparkles size={18} />, color: "from-purple-500 to-violet-600" }
    ];

    return (
        <div className="flex-1 flex flex-col h-full bg-gradient-to-b from-neutral-50 to-white relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-[0.02] pointer-events-none">
                <div className="absolute inset-0" style={{
                    backgroundImage: `radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)`,
                    backgroundSize: '24px 24px'
                }} />
            </div>

            {/* Messages Area with proper scrolling */}
            <div
                ref={scrollContainerRef}
                onScroll={handleScroll}
                className="flex-1 overflow-y-auto overflow-x-hidden scroll-smooth"
                style={{
                    scrollbarWidth: 'thin',
                    scrollbarColor: '#d1d5db transparent'
                }}
            >
                <div className="min-h-full flex flex-col">
                    {/* Empty State / Welcome Screen */}
                    {isNewSession && messages.length === 0 && (
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                            className="flex-1 flex flex-col items-center justify-center text-center px-4 py-8 md:py-16"
                        >
                            {/* Avatar/Logo */}
                            <motion.div
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                transition={{ delay: 0.1, type: "spring", stiffness: 200 }}
                                className="relative mb-6"
                            >
                                <div className="w-20 h-20 md:w-24 md:h-24 bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-500/25">
                                    <Bot size={40} className="text-white" strokeWidth={1.5} />
                                </div>
                                <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-4 border-white shadow-lg" />
                            </motion.div>

                            {/* Welcome Text */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 }}
                                className="space-y-3 mb-8 max-w-lg"
                            >
                                <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold text-neutral-900 tracking-tight">
                                    Xin chào, {user?.fullName?.split(' ').pop() || 'bạn'}! 👋
                                </h1>
                                <p className="text-neutral-500 text-base md:text-lg leading-relaxed">
                                    Tôi là <span className="font-semibold text-primary-600">DocuMind AI</span>, trợ lý thông minh giúp bạn
                                    tra cứu và khai thác thông tin từ tài liệu.
                                </p>
                            </motion.div>

                            {/* Suggested Prompts */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                                className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-2xl"
                            >
                                {suggestedPrompts.map((item, idx) => (
                                    <motion.button
                                        key={idx}
                                        whileHover={{ scale: 1.02, y: -2 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => onSendMessage(item.text)}
                                        className="group flex items-center gap-3 p-4 bg-white hover:bg-neutral-50 border border-neutral-200 hover:border-primary-300 rounded-2xl transition-all duration-200 shadow-sm hover:shadow-lg text-left"
                                    >
                                        <div className={`p-2.5 bg-gradient-to-br ${item.color} rounded-xl text-white shadow-lg group-hover:shadow-xl transition-shadow`}>
                                            {item.icon}
                                        </div>
                                        <span className="font-medium text-neutral-700 group-hover:text-neutral-900 transition-colors">
                                            {item.text}
                                        </span>
                                    </motion.button>
                                ))}
                            </motion.div>

                            {/* Tip */}
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="mt-8 text-xs text-neutral-400"
                            >
                                💡 Tip: Nhấn <kbd className="px-1.5 py-0.5 bg-neutral-100 rounded text-neutral-500 font-mono">Enter</kbd> để gửi,{' '}
                                <kbd className="px-1.5 py-0.5 bg-neutral-100 rounded text-neutral-500 font-mono">Shift + Enter</kbd> để xuống dòng
                            </motion.p>
                        </motion.div>
                    )}

                    {/* Message List */}
                    {(messages.length > 0 || !isNewSession) && (
                        <div className="flex-1 p-4 md:p-6 lg:p-8">
                            <div className="max-w-4xl mx-auto space-y-1">
                                <AnimatePresence initial={false} mode="popLayout">
                                    {messages.map((msg, index) => (
                                        <MessageBubble
                                            key={msg.id || index}
                                            message={{ ...msg, onViewSource }}
                                            isUser={msg.role === 'USER'}
                                            isLast={index === messages.length - 1}
                                        />
                                    ))}
                                </AnimatePresence>

                                {/* Typing Indicator */}
                                <AnimatePresence>
                                    {loading && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -10 }}
                                            className="flex gap-3 md:gap-4"
                                        >
                                            <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shrink-0 shadow-lg shadow-primary-500/20">
                                                <Bot size={18} className="text-white" />
                                            </div>
                                            <div className="bg-white border border-neutral-200 px-5 py-4 rounded-2xl rounded-tl-md shadow-sm">
                                                <div className="flex items-center gap-1.5">
                                                    <motion.span
                                                        animate={{ scale: [1, 1.2, 1] }}
                                                        transition={{ repeat: Infinity, duration: 1, delay: 0 }}
                                                        className="w-2 h-2 bg-primary-500 rounded-full"
                                                    />
                                                    <motion.span
                                                        animate={{ scale: [1, 1.2, 1] }}
                                                        transition={{ repeat: Infinity, duration: 1, delay: 0.2 }}
                                                        className="w-2 h-2 bg-primary-400 rounded-full"
                                                    />
                                                    <motion.span
                                                        animate={{ scale: [1, 1.2, 1] }}
                                                        transition={{ repeat: Infinity, duration: 1, delay: 0.4 }}
                                                        className="w-2 h-2 bg-primary-300 rounded-full"
                                                    />
                                                </div>
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>

                                {/* Scroll anchor */}
                                <div ref={messagesEndRef} className="h-4" />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Scroll to Bottom Button */}
            <AnimatePresence>
                {showScrollButton && (
                    <motion.button
                        initial={{ opacity: 0, scale: 0.8, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.8, y: 10 }}
                        onClick={() => scrollToBottom()}
                        className="absolute bottom-32 md:bottom-36 right-4 md:right-8 p-3 bg-white border border-neutral-200 rounded-full shadow-lg hover:shadow-xl hover:border-primary-300 transition-all z-20 group"
                        title="Cuộn xuống tin nhắn mới nhất"
                    >
                        <ArrowDown size={20} className="text-neutral-600 group-hover:text-primary-600 transition-colors" />
                    </motion.button>
                )}
            </AnimatePresence>

            {/* Input Area - Fixed at bottom */}
            <div className="relative z-10 bg-gradient-to-t from-white via-white to-transparent pt-4">
                <div className="bg-white/80 backdrop-blur-xl border-t border-neutral-100">
                    <MessageInput
                        onSend={onSendMessage}
                        disabled={loading}
                        placeholder="Nhập câu hỏi của bạn..."
                    />
                </div>
            </div>
        </div>
    );
};

export default ChatArea;
