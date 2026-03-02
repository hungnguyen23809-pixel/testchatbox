import React, { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import { useAuth } from '../../contexts/AuthContext';
import { Menu, X, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AppLayout = ({
    children,
    sessions = [],
    currentSessionId,
    onSelectSession,
    onNewSession
}) => {
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    // Close mobile menu on route change or session select
    useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [currentSessionId]);

    // Handle escape key to close mobile menu
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape') setIsMobileMenuOpen(false);
        };
        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, []);

    return (
        <div className="flex h-screen h-[100dvh] bg-neutral-100 overflow-hidden relative">
            {/* Mobile Menu Overlay */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden"
                        onClick={() => setIsMobileMenuOpen(false)}
                    />
                )}
            </AnimatePresence>

            {/* Sidebar - Desktop & Tablet */}
            <div className="hidden md:block h-full shrink-0">
                <Sidebar
                    sessions={sessions}
                    currentSessionId={currentSessionId}
                    onSelectSession={onSelectSession}
                    onNewSession={onNewSession}
                    isCollapsed={isSidebarCollapsed}
                    toggleCollapse={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                />
            </div>

            {/* Sidebar - Mobile */}
            <AnimatePresence>
                {isMobileMenuOpen && (
                    <motion.div
                        initial={{ x: '-100%' }}
                        animate={{ x: 0 }}
                        exit={{ x: '-100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed inset-y-0 left-0 z-50 md:hidden w-[85vw] max-w-[320px]"
                    >
                        <Sidebar
                            sessions={sessions}
                            currentSessionId={currentSessionId}
                            onSelectSession={(s) => {
                                onSelectSession(s);
                                setIsMobileMenuOpen(false);
                            }}
                            onNewSession={() => {
                                onNewSession();
                                setIsMobileMenuOpen(false);
                            }}
                            isCollapsed={false}
                            toggleCollapse={() => {}}
                        />
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content Area */}
            <div className="flex-1 flex flex-col h-full min-w-0 relative">
                {/* Mobile Header */}
                <div className="md:hidden flex items-center justify-between px-4 py-3 bg-white border-b border-neutral-200 shadow-sm safe-area-top">
                    <div className="flex items-center gap-3">
                        <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                            className="p-2 -ml-2 text-neutral-700 hover:bg-neutral-100 rounded-xl transition-colors"
                            aria-label="Toggle menu"
                        >
                            <AnimatePresence mode="wait">
                                {isMobileMenuOpen ? (
                                    <motion.div
                                        key="close"
                                        initial={{ rotate: -90, opacity: 0 }}
                                        animate={{ rotate: 0, opacity: 1 }}
                                        exit={{ rotate: 90, opacity: 0 }}
                                        transition={{ duration: 0.15 }}
                                    >
                                        <X size={24} />
                                    </motion.div>
                                ) : (
                                    <motion.div
                                        key="menu"
                                        initial={{ rotate: 90, opacity: 0 }}
                                        animate={{ rotate: 0, opacity: 1 }}
                                        exit={{ rotate: -90, opacity: 0 }}
                                        transition={{ duration: 0.15 }}
                                    >
                                        <Menu size={24} />
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </motion.button>
                        <span className="font-bold text-lg text-neutral-900">DocuMind</span>
                    </div>
                    <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={onNewSession}
                        className="flex items-center gap-2 px-3 py-2 bg-primary-600 text-white text-sm font-medium rounded-xl hover:bg-primary-700 transition-colors shadow-lg shadow-primary-600/20"
                    >
                        <Plus size={18} />
                        <span className="hidden xs:inline">Chat mới</span>
                    </motion.button>
                </div>

                <main className="flex-1 overflow-hidden relative bg-white md:rounded-tl-2xl md:shadow-inner">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default AppLayout;
