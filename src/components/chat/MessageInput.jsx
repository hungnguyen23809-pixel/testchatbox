import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MessageInput = ({ onSend, disabled, placeholder = "Nhập câu hỏi của bạn..." }) => {
    const [message, setMessage] = useState('');
    const [isFocused, setIsFocused] = useState(false);
    const textareaRef = useRef(null);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (message.trim() && !disabled) {
            onSend(message.trim());
            setMessage('');
            if (textareaRef.current) {
                textareaRef.current.style.height = 'auto';
            }
        }
    };

    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSubmit(e);
        }
    };

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
        }
    }, [message]);

    // Auto focus on mount
    useEffect(() => {
        if (textareaRef.current && !disabled) {
            textareaRef.current.focus();
        }
    }, [disabled]);

    const characterCount = message.length;
    const maxChars = 4000;

    return (
        <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-4 md:py-6">
            <form onSubmit={handleSubmit} className="relative">
                {/* Main Input Container */}
                <div className={`
                    relative flex items-end gap-2 p-2 sm:p-3 
                    bg-white rounded-2xl sm:rounded-3xl 
                    border-2 transition-all duration-300 shadow-lg
                    ${isFocused 
                        ? 'border-primary-400 shadow-xl shadow-primary-500/10 ring-4 ring-primary-500/5' 
                        : 'border-neutral-200 hover:border-neutral-300 shadow-neutral-200/50'}
                    ${disabled ? 'opacity-60 cursor-not-allowed' : ''}
                `}>
                    {/* Attachment Button */}
                    <button
                        type="button"
                        className="hidden sm:flex p-2.5 text-neutral-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200"
                        title="Đính kèm file (Sắp ra mắt)"
                        disabled
                    >
                        <Paperclip size={20} />
                    </button>

                    {/* Textarea */}
                    <textarea
                        ref={textareaRef}
                        value={message}
                        onChange={(e) => setMessage(e.target.value.slice(0, maxChars))}
                        onKeyDown={handleKeyDown}
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        placeholder={placeholder}
                        disabled={disabled}
                        rows={1}
                        className={`
                            flex-1 min-h-[44px] max-h-[150px] py-3 px-2 sm:px-3
                            bg-transparent border-none outline-none resize-none 
                            text-neutral-800 placeholder:text-neutral-400 
                            text-base leading-relaxed
                            disabled:cursor-not-allowed
                        `}
                    />

                    {/* Action Buttons */}
                    <div className="flex items-center gap-1 sm:gap-2">
                        {/* Voice Input Button (placeholder) */}
                        <button
                            type="button"
                            className="hidden md:flex p-2.5 text-neutral-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-all duration-200"
                            title="Nhập bằng giọng nói (Sắp ra mắt)"
                            disabled
                        >
                            <Mic size={20} />
                        </button>

                        {/* Send Button */}
                        <AnimatePresence mode="wait">
                            {message.trim() ? (
                                <motion.button
                                    key="send"
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.8, opacity: 0 }}
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    type="submit"
                                    disabled={disabled}
                                    className={`
                                        p-3 rounded-xl transition-all duration-200
                                        ${disabled 
                                            ? 'bg-neutral-300 cursor-not-allowed' 
                                            : 'bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40'}
                                        text-white
                                    `}
                                >
                                    <Send size={18} className="translate-x-[1px]" />
                                </motion.button>
                            ) : (
                                <motion.div
                                    key="placeholder"
                                    initial={{ scale: 0.8, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    exit={{ scale: 0.8, opacity: 0 }}
                                    className="p-3 rounded-xl bg-neutral-100 text-neutral-400"
                                >
                                    <Send size={18} />
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Footer Info */}
                <div className="flex items-center justify-between mt-2 px-2">
                    <p className="text-[10px] sm:text-xs text-neutral-400">
                        <span className="hidden sm:inline">AI có thể mắc lỗi. </span>
                        <span className="text-neutral-500">Hãy kiểm tra lại thông tin quan trọng.</span>
                    </p>
                    {message.length > 0 && (
                        <p className={`text-[10px] sm:text-xs ${characterCount > maxChars * 0.9 ? 'text-amber-500' : 'text-neutral-400'}`}>
                            {characterCount.toLocaleString()}/{maxChars.toLocaleString()}
                        </p>
                    )}
                </div>
            </form>
        </div>
    );
};

export default MessageInput;
