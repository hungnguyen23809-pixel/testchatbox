import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, FileText, Users, Activity, Layers, ArrowLeft } from 'lucide-react';
import DocumentUpload from '../components/admin/DocumentUpload';
import DocumentList from '../components/admin/DocumentList';
import { adminService } from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const AdminDashboard = () => {
    const { isAdmin } = useAuth();
    const [refreshList, setRefreshList] = useState(0);
    const [stats, setStats] = useState({
        totalDocuments: 0,
        totalUsers: 0,
        processedDocuments: 0
    });

    useEffect(() => {
        fetchStats();
    }, [refreshList]);

    const fetchStats = async () => {
        try {
            const data = await adminService.getStatistics();
            if (data) setStats(data);
        } catch (err) {
            console.error('Failed to fetch stats:', err);
        }
    };

    const handleUploadSuccess = () => {
        setRefreshList(prev => prev + 1);
        fetchStats();
    };

    return (
        <div className="max-w-7xl mx-auto space-y-8 p-4 sm:p-6 md:p-10 pb-20 bg-white">
            <div className="flex flex-col gap-4 border-b-2 border-black pb-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-white border-2 border-black rounded-lg text-black">
                            <Layers size={24} />
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">
                            Kho Tri Thức
                        </h1>
                    </div>
                    <button
                        onClick={() => window.location.href = '/'}
                        className="text-sm font-medium text-gray-500 hover:text-black transition-colors flex items-center gap-1"
                    >
                        <ArrowLeft size={16} />
                        Quay lại Chat
                    </button>
                </div>
                <p className="text-gray-600 max-w-2xl ml-0 sm:ml-11 text-sm sm:text-base">
                    Quản lý tài liệu và tài nguyên cho hệ thống xử lý RAG.
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
                <StatCard
                    icon={<FileText size={24} />}
                    label="Tổng số Tài liệu"
                    value={stats.totalDocuments}
                    color="blue"
                />
                <StatCard
                    icon={<Database size={24} />}
                    label="Hoàn tất xử lý"
                    value={stats.processedDocuments}
                    color="green"
                />
                <StatCard
                    icon={<Users size={24} />}
                    label="Người dùng hoạt động"
                    value={stats.totalUsers}
                    color="purple"
                />
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
                {/* Upload Section - Only for Admin */}
                {isAdmin && (
                    <div className="lg:col-span-1">
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white border-2 border-black rounded-lg shadow-lg p-4 sm:p-6 h-full"
                        >
                            <h2 className="text-base sm:text-lg font-bold text-black mb-4 sm:mb-6 flex items-center gap-2 border-b-2 border-gray-200 pb-3 sm:pb-4">
                                <Activity size={20} className="text-black" />
                                Tải lên Nội dung Mới
                            </h2>
                            <DocumentUpload onUploadSuccess={handleUploadSuccess} />
                        </motion.div>
                    </div>
                )}

                {/* List Section */}
                <div className={isAdmin ? "lg:col-span-2" : "lg:col-span-3"}>
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="bg-white border-2 border-black rounded-lg shadow-lg p-4 sm:p-6 min-h-[500px]"
                    >
                        <DocumentList refreshTrigger={refreshList} />
                    </motion.div>
                </div>
            </div>
        </div>
    );
};

const StatCard = ({ icon, label, value, color }) => {
    const colors = {
        blue: "bg-blue-50 border-blue-600",
        green: "bg-green-50 border-green-600",
        purple: "bg-purple-50 border-purple-600"
    };

    const iconColors = {
        blue: "text-blue-600",
        green: "text-green-600",
        purple: "text-purple-600"
    };

    return (
        <div className="bg-white border-2 border-black p-4 sm:p-6 rounded-lg shadow-lg flex items-center gap-3 sm:gap-5 hover:shadow-xl transition-all">
            <div className={`p-3 sm:p-4 rounded-lg border-2 ${colors[color] || colors.blue}`}>
                <div className={iconColors[color] || iconColors.blue}>
                    {icon}
                </div>
            </div>
            <div>
                <p className="text-gray-600 text-xs sm:text-sm font-bold mb-1">{label}</p>
                <h3 className="text-2xl sm:text-3xl font-bold text-black tracking-tight">{value}</h3>
            </div>
        </div>
    );
};

export default AdminDashboard;
