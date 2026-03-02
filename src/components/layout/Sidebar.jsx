import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus,
    MessageSquare,
    LogOut,
    Database,
    ChevronLeft,
    ChevronRight,
    LayoutDashboard,
    Trash2,
    MoreHorizontal,
    Search
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

const Sidebar = ({
    sessions,
    currentSessionId,
    onSelectSession,
    onNewSession,
    isCollapsed,
    toggleCollapse
}) => {
    const { user, logout, isAdmin } = useAuth();
    const navigate = useNavigate();
    const [hoveredSession, setHoveredSession] = useState(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const filteredSessions = sessions.filter(session =>
        session.title?.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const formatSessionDate = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const now = new Date();
        const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0) return 'Hôm nay';
        if (diffDays === 1) return 'Hôm qua';
        if (diffDays < 7) return `${diffDays} ngày trước`;
        return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
    };

    return (
        <motion.div
            initial={{ width: isCollapsed ? 72 : 300 }}
            animate={{ width: isCollapsed ? 72 : 300 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="h-screen bg-gradient-to-b from-neutral-900 via-neutral-900 to-neutral-950 flex flex-col z-20 relative"
        >
            {/* Header / Branding */}
            <div className="p-4 border-b border-neutral-800 flex items-center justify-between h-[72px]">
                {!isCollapsed && (
                    <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="font-bold text-xl text-white tracking-tight flex items-center gap-3"
                    >
                        <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/20">
                            <LayoutDashboard size={18} className="text-white" />
                        </div>
                        <span className="bg-gradient-to-r from-white to-neutral-300 bg-clip-text text-transparent">
                            DocuMind
                        </span>
                    </motion.div>
                )}

                <button
                    onClick={onNewSession}
                    className={clsx(
                        "group relative overflow-hidden bg-primary-600 hover:bg-primary-500 text-white transition-all flex items-center justify-center font-semibold shadow-lg shadow-primary-600/30 hover:shadow-xl hover:shadow-primary-500/40",
                        isCollapsed ? "mx-auto w-10 h-10 rounded-xl" : "px-4 py-2.5 rounded-xl gap-2"
                    )}
                    title="Tạo cuộc trò chuyện mới"
                >
                    <Plus size={18} strokeWidth={2.5} />
                    {!isCollapsed && <span className="text-sm">Chat mới</span>}
                </button>
            </div>

            {/* Search Bar */}
            {!isCollapsed && sessions.length > 3 && (
                <div className="px-3 pt-3">
                    <div className="relative">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Tìm kiếm hội thoại..."
                            className="w-full pl-9 pr-4 py-2.5 bg-neutral-800/50 border border-neutral-700 rounded-xl text-sm text-neutral-200 placeholder:text-neutral-500 focus:outline-none focus:border-primary-500 focus:ring-1 focus:ring-primary-500/50 transition-all"
                        />
                    </div>
                </div>
            )}

            {/* Sessions List */}
            <div className="flex-1 overflow-y-auto overflow-x-hidden p-3 space-y-1 custom-scrollbar">
                {!isCollapsed && (
                    <div className="text-[11px] font-semibold text-neutral-500 uppercase tracking-wider px-3 mb-3 mt-2">
                        Lịch sử trò chuyện
                    </div>
                )}

                <AnimatePresence mode="popLayout">
                    {filteredSessions.map((session, index) => (
                        <motion.button
                            key={session.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ delay: index * 0.03 }}
                            onClick={() => onSelectSession(session)}
                            onMouseEnter={() => setHoveredSession(session.id)}
                            onMouseLeave={() => setHoveredSession(null)}
                            className={clsx(
                                "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 text-left group relative",
                                currentSessionId === session.id
                                    ? "bg-primary-600/20 text-white border border-primary-500/30"
                                    : "text-neutral-400 hover:text-white hover:bg-neutral-800/70"
                            )}
                            title={session.title}
                        >
                            <div className={clsx(
                                "w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                                currentSessionId === session.id
                                    ? "bg-primary-600/30 text-primary-400"
                                    : "bg-neutral-800 text-neutral-500 group-hover:bg-neutral-700 group-hover:text-neutral-300"
                            )}>
                                <MessageSquare size={16} />
                            </div>

                            {!isCollapsed && (
                                <>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium truncate">
                                            {session.title || 'Cuộc trò chuyện mới'}
                                        </p>
                                        <p className="text-[10px] text-neutral-500 mt-0.5">
                                            {formatSessionDate(session.lastMessageAt || session.createdAt)}
                                        </p>
                                    </div>

                                    {/* Session Actions */}
                                    <AnimatePresence>
                                        {hoveredSession === session.id && (
                                            <motion.button
                                                initial={{ opacity: 0, scale: 0.8 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.8 }}
                                                className="p-1.5 text-neutral-500 hover:text-red-400 hover:bg-neutral-700 rounded-lg transition-all"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    // TODO: Delete session
                                                }}
                                                title="Xóa cuộc trò chuyện"
                                            >
                                                <Trash2 size={14} />
                                            </motion.button>
                                        )}
                                    </AnimatePresence>
                                </>
                            )}
                        </motion.button>
                    ))}
                </AnimatePresence>

                {/* Empty State */}
                {filteredSessions.length === 0 && !isCollapsed && (
                    <div className="text-center py-12 px-4">
                        <div className="w-14 h-14 mx-auto mb-4 bg-neutral-800 rounded-2xl flex items-center justify-center">
                            <MessageSquare size={24} className="text-neutral-600" />
                        </div>
                        <p className="text-sm text-neutral-400 font-medium">
                            {searchQuery ? 'Không tìm thấy kết quả' : 'Chưa có cuộc trò chuyện'}
                        </p>
                        <p className="text-xs text-neutral-600 mt-1">
                            {searchQuery ? 'Thử tìm kiếm khác' : 'Bắt đầu chat để khởi tạo'}
                        </p>
                    </div>
                )}
            </div>

            {/* Knowledge Base Link */}
            <div className="p-3 border-t border-neutral-800">
                <button
                    onClick={() => navigate('/admin')}
                    className={clsx(
                        "flex items-center gap-3 w-full p-3 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all font-medium group",
                        isCollapsed && "justify-center"
                    )}
                    title="Quản lý tài liệu"
                >
                    <div className="p-2 bg-neutral-800 group-hover:bg-neutral-700 rounded-lg transition-colors">
                        <Database size={18} className="text-neutral-500 group-hover:text-primary-400 transition-colors" />
                    </div>
                    {!isCollapsed && <span className="text-sm">Kho kiến thức</span>}
                </button>
            </div>

            {/* User Profile */}
            <div className="p-3 border-t border-neutral-800">
                <div className={clsx(
                    "flex items-center gap-3 p-3 rounded-xl bg-neutral-800/50",
                    isCollapsed && "justify-center"
                )}>
                    {/* User Avatar */}
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-sm shadow-lg">
                        {user?.fullName?.charAt(0) || user?.username?.charAt(0) || 'U'}
                    </div>

                    {!isCollapsed && (
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-white truncate">
                                {user?.fullName || user?.username}
                            </p>
                            <button
                                onClick={handleLogout}
                                className="text-xs text-neutral-500 hover:text-red-400 flex items-center gap-1.5 transition-colors font-medium mt-0.5 group"
                            >
                                <LogOut size={12} className="group-hover:translate-x-0.5 transition-transform" />
                                Đăng xuất
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Collapse Toggle */}
            <button
                onClick={toggleCollapse}
                className="absolute -right-3 top-20 w-6 h-6 bg-neutral-800 border border-neutral-700 shadow-lg rounded-full flex items-center justify-center text-neutral-400 hover:text-white hover:bg-primary-600 hover:border-primary-500 z-30 hidden md:flex transition-all"
            >
                {isCollapsed ? <ChevronRight size={14} strokeWidth={2.5} /> : <ChevronLeft size={14} strokeWidth={2.5} />}
            </button>
        </motion.div>
    );
};

export default Sidebar;
