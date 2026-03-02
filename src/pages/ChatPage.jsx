import React, { useState } from 'react';
import AppLayout from '../components/layout/AppLayout';
import ChatArea from '../components/chat/ChatArea';
import SourcePreview from '../components/chat/SourcePreview';
import { useChat } from '../hooks/useChat';
import { useAuth } from '../contexts/AuthContext';
import { motion } from 'framer-motion';
import { MessageSquare, Sparkles, FileText, Search, Zap } from 'lucide-react';

const ChatPage = () => {
    const { user } = useAuth();
    const [previewDocId, setPreviewDocId] = useState(null);
    const [previewDocTitle, setPreviewDocTitle] = useState('');

    const {
        sessions,
        currentSessionId,
        messages,
        loading,
        sendMessage,
        setCurrentSessionId,
        createNewSession
    } = useChat(user);

    const handleViewSource = (id, title) => {
        setPreviewDocId(id);
        setPreviewDocTitle(title);
    };

    const isEmptySession = !currentSessionId && messages.length === 0;

    return (
        <AppLayout
            sessions={sessions}
            currentSessionId={currentSessionId}
            onSelectSession={(session) => setCurrentSessionId(session.id)}
            onNewSession={() => createNewSession()}
        >
            <div className="h-full bg-gradient-to-br from-neutral-50 via-white to-primary-50/20 flex flex-col relative overflow-hidden">
                {/* Decorative Background Elements */}
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary-500/5 rounded-full blur-3xl"></div>
                    <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-primary-500/5 rounded-full blur-3xl"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-r from-transparent via-primary-500/3 to-transparent rounded-full blur-3xl"></div>
                </div>

                {isEmptySession ? (
                    <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8 relative z-10">
                        <div className="text-center max-w-3xl w-full">
                            {/* Hero Icon */}
                            <motion.div
                                initial={{ scale: 0.8, opacity: 0 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                                className="relative inline-block mb-8"
                            >
                                <div className="w-24 h-24 sm:w-28 sm:h-28 mx-auto bg-gradient-to-br from-primary-500 to-primary-700 rounded-3xl flex items-center justify-center shadow-2xl shadow-primary-500/30 transform hover:scale-105 transition-transform duration-300">
                                    <Sparkles size={48} className="text-white" strokeWidth={1.5} />
                                </div>
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.3, type: "spring" }}
                                    className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full border-4 border-white flex items-center justify-center shadow-lg"
                                >
                                    <Zap size={14} className="text-white" />
                                </motion.div>
                            </motion.div>

                            {/* Welcome Text */}
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.2 }}
                            >
                                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-neutral-900 mb-4 tracking-tight">
                                    Chào mừng đến với{' '}
                                    <span className="bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
                                        DocuMind
                                    </span>
                                </h1>
                                <p className="text-base sm:text-lg text-neutral-600 mb-10 max-w-xl mx-auto leading-relaxed">
                                    Trợ lý tài liệu thông minh của bạn. Đặt câu hỏi, tìm kiếm thông tin và khám phá kho tri thức một cách dễ dàng.
                                </p>
                            </motion.div>

                            {/* Quick Actions */}
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.3 }}
                                className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 max-w-2xl mx-auto"
                            >
                                <QuickActionCard
                                    icon={<MessageSquare className="text-blue-600" size={24} />}
                                    title="Hỏi đáp thông minh"
                                    description="Nhận câu trả lời chính xác từ tài liệu"
                                    gradient="from-blue-50 to-blue-100"
                                    border="border-blue-200"
                                />
                                <QuickActionCard
                                    icon={<Search className="text-emerald-600" size={24} />}
                                    title="Tìm kiếm nhanh"
                                    description="Khám phá thông tin chi tiết trong tài liệu"
                                    gradient="from-emerald-50 to-emerald-100"
                                    border="border-emerald-200"
                                />
                                <QuickActionCard
                                    icon={<FileText className="text-purple-600" size={24} />}
                                    title="Trích dẫn nguồn"
                                    description="Xem nguồn tham khảo cụ thể"
                                    gradient="from-purple-50 to-purple-100"
                                    border="border-purple-200"
                                />
                            </motion.div>

                            {/* CTA Button */}
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.4 }}
                            >
                                <button
                                    onClick={() => createNewSession()}
                                    className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-semibold rounded-2xl shadow-xl shadow-primary-500/30 hover:shadow-2xl hover:shadow-primary-500/40 transform hover:-translate-y-1 transition-all duration-300 overflow-hidden"
                                >
                                    <span className="absolute inset-0 bg-gradient-to-r from-primary-700 to-primary-800 opacity-0 group-hover:opacity-100 transition-opacity"></span>
                                    <MessageSquare size={20} className="relative z-10" />
                                    <span className="relative z-10">Bắt đầu cuộc trò chuyện</span>
                                </button>
                            </motion.div>

                            {/* Suggested Prompts */}
                            <motion.div
                                initial={{ y: 20, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ delay: 0.5 }}
                                className="mt-12 pt-8 border-t border-neutral-200/50"
                            >
                                <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-4">
                                    Gợi ý câu hỏi
                                </p>
                                <div className="flex flex-wrap justify-center gap-2">
                                    {[
                                        "Tóm tắt nội dung chính",
                                        "Những điểm quan trọng là gì?",
                                        "Giải thích khái niệm này",
                                        "So sánh các phương án"
                                    ].map((prompt, idx) => (
                                        <motion.button
                                            key={idx}
                                            whileHover={{ scale: 1.03, y: -2 }}
                                            whileTap={{ scale: 0.98 }}
                                            onClick={() => {
                                                createNewSession();
                                                setTimeout(() => sendMessage(prompt), 500);
                                            }}
                                            className="px-4 py-2.5 bg-white border-2 border-neutral-200 rounded-xl text-sm text-neutral-700 hover:border-primary-400 hover:text-primary-700 hover:bg-primary-50 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                                        >
                                            {prompt}
                                        </motion.button>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    </div>
                ) : (
                    <div className="flex-1 relative z-10 overflow-hidden">
                        <ChatArea
                            messages={messages}
                            onSendMessage={sendMessage}
                            onViewSource={handleViewSource}
                            loading={loading}
                            isNewSession={!currentSessionId || messages.length === 0}
                        />
                    </div>
                )}

                <SourcePreview
                    isOpen={Boolean(previewDocId)}
                    documentId={previewDocId}
                    documentTitle={previewDocTitle}
                    onClose={() => setPreviewDocId(null)}
                />
            </div>
        </AppLayout>
    );
};

// Quick Action Card Component
const QuickActionCard = ({ icon, title, description, gradient, border }) => {
    return (
        <motion.div
            whileHover={{ y: -4, scale: 1.02 }}
            className={`group p-5 bg-gradient-to-br ${gradient} border-2 ${border} rounded-2xl hover:shadow-lg transition-all duration-300 cursor-default`}
        >
            <div className="mb-3 transform group-hover:scale-110 transition-transform duration-300">
                {icon}
            </div>
            <h3 className="font-bold text-neutral-900 mb-1.5 text-sm">
                {title}
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
                {description}
            </p>
        </motion.div>
    );
};

export default ChatPage;
