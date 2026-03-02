import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileText, Loader2, Maximize2, Minimize2 } from 'lucide-react';
import { chatService } from '../../services/api';
import ReactMarkdown from 'react-markdown';

const SourcePreview = ({ isOpen, onClose, documentId, documentTitle }) => {
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isExpanded, setIsExpanded] = useState(false);

    useEffect(() => {
        if (isOpen && documentId) {
            fetchContent();
        }
    }, [isOpen, documentId]);

    const fetchContent = async () => {
        try {
            setLoading(true);
            setError(null);
            setContent('');

            const data = await chatService.getDocumentPreview(documentId);
            setContent(data);
        } catch (err) {
            console.error('Failed to fetch document content:', err);
            setError('Could not load document content. It might have been deleted or you do not have permission to view it.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
                    />

                    {/* Sidebar Panel */}
                    <motion.div
                        initial={{ x: '100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className={`fixed right-0 top-0 h-full bg-surface border-l border-white/10 shadow-2xl z-50 flex flex-col transition-all duration-300
              ${isExpanded ? 'w-full md:w-[800px]' : 'w-full md:w-[450px]'}
            `}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-white/10 bg-white/5">
                            <div className="flex items-center gap-3 overflow-hidden">
                                <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 shrink-0">
                                    <FileText size={20} />
                                </div>
                                <div className="min-w-0">
                                    <h3 className="font-semibold text-white/90 truncate">
                                        {documentTitle || 'Document Preview'}
                                    </h3>
                                    <p className="text-xs text-white/50">Source Content</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => setIsExpanded(!isExpanded)}
                                    className="p-2 text-white/40 hover:text-white hover:bg-white/10 rounded-lg transition-colors hidden md:block"
                                    title={isExpanded ? "Collapse" : "Expand"}
                                >
                                    {isExpanded ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
                                </button>
                                <button
                                    onClick={onClose}
                                    className="p-2 text-white/40 hover:text-white hover:bg-red-500/10 hover:text-red-400 rounded-lg transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar bg-neutral-900/50">
                            {loading ? (
                                <div className="flex flex-col items-center justify-center h-full text-white/40 space-y-4">
                                    <Loader2 size={32} className="animate-spin text-blue-500" />
                                    <p>Loading content...</p>
                                </div>
                            ) : error ? (
                                <div className="flex flex-col items-center justify-center h-full text-red-400 p-6 text-center">
                                    <div className="p-3 bg-red-500/10 rounded-full mb-4">
                                        <X size={24} />
                                    </div>
                                    <p>{error}</p>
                                    <button
                                        onClick={fetchContent}
                                        className="mt-4 px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-white transition-colors"
                                    >
                                        Retry
                                    </button>
                                </div>
                            ) : (
                                <div className="prose prose-invert prose-sm max-w-none">
                                    <div className="whitespace-pre-wrap font-mono text-sm leading-relaxed text-white/80">
                                        {content}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="p-4 border-t border-white/10 bg-white/5 text-xs text-center text-white/30">
                            Content extracted by Documind AI
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default SourcePreview;
