import React from 'react';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { User, Bot, FileText, Sparkles, Copy, Check, Clock } from 'lucide-react';
import clsx from 'clsx';

const MessageBubble = ({ message, isUser, isLast }) => {
    const [copied, setCopied] = React.useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(message.message);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        return date.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 15, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            layout
            className={clsx(
                "flex gap-3 md:gap-4 py-4 group",
                isUser ? "flex-row-reverse" : "flex-row"
            )}
        >
            {/* Avatar */}
            <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className={clsx(
                    "w-8 h-8 md:w-10 md:h-10 rounded-full flex items-center justify-center shrink-0 shadow-md",
                    isUser
                        ? "bg-gradient-to-br from-neutral-700 to-neutral-900 text-white"
                        : "bg-gradient-to-br from-primary-500 to-primary-600 text-white"
                )}
            >
                {isUser ? <User size={18} /> : <Bot size={18} />}
            </motion.div>

            {/* Message Content */}
            <div className={clsx(
                "flex-1 min-w-0 max-w-[85%] md:max-w-[75%]",
                isUser ? "items-end flex flex-col" : "items-start"
            )}>
                {/* Sender Label */}
                <div className={clsx(
                    "text-xs font-medium mb-1.5 px-1",
                    isUser ? "text-neutral-500 text-right" : "text-primary-600"
                )}>
                    {isUser ? 'Bạn' : 'DocuMind AI'}
                </div>

                <div className={clsx(
                    "relative rounded-2xl p-4 md:p-5 shadow-sm text-sm md:text-[15px] leading-relaxed transition-all duration-200",
                    isUser
                        ? "bg-gradient-to-br from-neutral-800 to-neutral-900 text-white rounded-tr-md"
                        : "bg-white border border-neutral-200 text-neutral-800 rounded-tl-md hover:shadow-md hover:border-neutral-300"
                )}>
                    {/* Copy Button - Only for AI messages */}
                    {!isUser && (
                        <button
                            onClick={handleCopy}
                            className="absolute top-3 right-3 p-2 text-neutral-400 hover:text-primary-600 bg-neutral-50 hover:bg-primary-50 border border-neutral-200 hover:border-primary-200 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200 z-10"
                            title="Sao chép nội dung"
                        >
                            {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                        </button>
                    )}

                    {isUser ? (
                        <p className="whitespace-pre-wrap break-words">{message.message}</p>
                    ) : (
                        <div className="prose prose-sm md:prose-base prose-neutral max-w-none prose-p:my-2 prose-ul:my-2 prose-ol:my-2 prose-li:my-0.5 prose-headings:mt-4 prose-headings:mb-2 prose-code:bg-neutral-100 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-primary-700 prose-code:font-normal prose-pre:bg-neutral-900 prose-pre:text-neutral-100">
                            <ReactMarkdown>{message.message}</ReactMarkdown>
                        </div>
                    )}
                </div>

                {/* Source Documents & Confidence (Only for AI) */}
                {!isUser && (
                    <SourceChips
                        sources={message.sourceDocuments}
                        confidence={message.confidenceScore}
                        onViewSource={message.onViewSource}
                    />
                )}

                {/* Timestamp */}
                <div className={clsx(
                    "flex items-center gap-1.5 text-[10px] text-neutral-400 mt-2 px-1",
                    isUser ? "justify-end" : "justify-start"
                )}>
                    <Clock size={10} />
                    <span>{formatTime(message.timestamp)}</span>
                </div>
            </div>
        </motion.div>
    );
};

const SourceChips = ({ sources, confidence, onViewSource }) => {
    let parsedSources = [];

    try {
        if (Array.isArray(sources)) {
            parsedSources = sources;
        } else if (typeof sources === 'string') {
            parsedSources = JSON.parse(sources);
        }
    } catch (e) {
        console.warn("Failed to parse sources", e);
        if (typeof sources === 'string' && sources.length > 0) {
            parsedSources = [sources];
        }
    }

    if (!parsedSources || parsedSources.length === 0) return null;

    return (
        <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3 space-y-2"
        >
            {/* Source Documents */}
            <div className="flex flex-wrap gap-2">
                {parsedSources.slice(0, 3).map((doc, idx) => {
                    if (!doc) return null;

                    const isObj = typeof doc === 'object';
                    const docId = isObj ? doc.id : doc;
                    const rawName = isObj ? doc.name : String(doc);
                    const docName = rawName.startsWith('Document') ? rawName : `Tài liệu ${rawName}`;

                    return (
                        <motion.button
                            key={idx}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={() => onViewSource && onViewSource(docId, docName)}
                            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-200 rounded-xl text-xs font-medium text-primary-700 hover:border-primary-400 hover:shadow-md transition-all cursor-pointer group"
                            title="Nhấn để xem nội dung đầy đủ"
                        >
                            <FileText size={14} className="text-primary-500 group-hover:text-primary-600" />
                            <span className="truncate max-w-[120px] md:max-w-[180px]">{docName}</span>
                        </motion.button>
                    );
                })}
                {parsedSources.length > 3 && (
                    <div className="px-3 py-2 bg-neutral-100 text-xs text-neutral-600 rounded-xl border border-neutral-200 font-medium">
                        +{parsedSources.length - 3} tài liệu khác
                    </div>
                )}
            </div>

            {/* Confidence Score */}
            {confidence > 0 && (
                <div className="flex items-center gap-2 text-xs text-neutral-500 pl-1">
                    <Sparkles size={12} className="text-amber-500" />
                    <span>Độ tin cậy: <span className="font-semibold text-amber-600">{Math.round(confidence * 100)}%</span></span>
                </div>
            )}
        </motion.div>
    );
};

export default MessageBubble;
