import React, { useState, useEffect } from 'react';
import { adminService } from '../../services/api';
import { FileText, Trash2, Calendar, HardDrive, Search, AlertCircle, Loader2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

const DocumentList = ({ refreshTrigger }) => {
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { isAdmin } = useAuth();
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchDocuments();
    }, [refreshTrigger]);

    const fetchDocuments = async () => {
        try {
            setLoading(true);
            const data = await adminService.getAllDocuments();
            setDocuments(data);
            setError(null);
        } catch (err) {
            console.error('Failed to fetch documents:', err);
            setError('Unable to load documents. Please check your connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this document?')) return;

        try {
            await adminService.deleteDocument(id);
            setDocuments(documents.filter(doc => doc.id !== id));
        } catch (err) {
            console.error('Failed to delete document:', err);
            alert('Failed to delete document');
        }
    };

    const filteredDocs = documents.filter(doc =>
        doc.filename.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && documents.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-neutral-400">
                <Loader2 size={32} className="animate-spin mb-3 text-primary-500" />
                <p>Đang tải tài liệu...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-red-500 bg-red-50 rounded-xl border border-red-100">
                <AlertCircle size={32} className="mb-2" />
                <p>{error}</p>
                <button
                    onClick={fetchDocuments}
                    className="mt-4 px-4 py-2 bg-white border border-red-200 text-red-600 rounded-lg hover:bg-red-50 transition-colors text-sm font-medium shadow-sm"
                >
                    Thử lại
                </button>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h2 className="text-lg font-semibold text-neutral-900 flex items-center gap-2">
                    <FileText size={20} className="text-primary-600" />
                    Thư viện tài liệu
                    <span className="bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded-full text-xs font-medium border border-neutral-200">
                        {documents.length}
                    </span>
                </h2>

                <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400" size={16} />
                    <input
                        type="text"
                        placeholder="Tìm kiếm tài liệu..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 bg-white border border-neutral-200 rounded-lg text-sm text-neutral-800 placeholder:text-neutral-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-all shadow-sm"
                    />
                </div>
            </div>

            {filteredDocs.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-neutral-400 border-2 border-dashed border-neutral-200 rounded-xl bg-neutral-50/50">
                    <FileText size={48} className="mb-3 opacity-20" />
                    <p className="font-medium">Không tìm thấy tài liệu</p>
                    <p className="text-sm opacity-60">Hãy thử tìm từ khóa khác hoặc tải lên file mới.</p>
                </div>
            ) : (
                <div className="overflow-hidden rounded-xl border border-neutral-200 shadow-sm bg-white">
                    <div className="grid grid-cols-12 bg-neutral-50 border-b border-neutral-200 p-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">
                        <div className="col-span-6 md:col-span-5 pl-2">Tên file</div>
                        <div className="col-span-3 md:col-span-3">Ngày tải lên</div>
                        <div className="col-span-3 md:col-span-2 text-right md:text-left">Kích thước</div>
                        {isAdmin && <div className="hidden md:block md:col-span-2 text-right pr-2">Thao tác</div>}
                    </div>

                    <div className="divide-y divide-neutral-100 max-h-[500px] overflow-y-auto custom-scrollbar">
                        <AnimatePresence>
                            {filteredDocs.map((doc) => (
                                <motion.div
                                    key={doc.id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, height: 0 }}
                                    className="grid grid-cols-12 p-3 items-center hover:bg-neutral-50 transition-colors group"
                                >
                                    <div className="col-span-6 md:col-span-5 flex items-center gap-3 pl-2 overflow-hidden">
                                        <div className="p-2 bg-primary-50 text-primary-600 rounded-lg shrink-0">
                                            <FileText size={18} />
                                        </div>
                                        <span className="font-medium text-neutral-700 truncate text-sm" title={doc.filename}>
                                            {doc.filename}
                                        </span>
                                    </div>
                                    <div className="col-span-3 md:col-span-3 text-sm text-neutral-500 flex items-center gap-1.5">
                                        <Calendar size={12} className="shrink-0 opacity-50" />
                                        <span className="truncate">
                                            {new Date(doc.uploadDate).toLocaleDateString()}
                                        </span>
                                    </div>
                                    <div className="col-span-3 md:col-span-2 text-sm text-neutral-500 text-right md:text-left font-mono">
                                        {(doc.size / 1024).toFixed(0)} KB
                                    </div>
                                    {isAdmin && (
                                        <div className="col-span-12 md:col-span-2 flex justify-end mt-2 md:mt-0 pr-2">
                                            <button
                                                onClick={() => handleDelete(doc.id)}
                                                className="p-1.5 text-neutral-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                title="Xóa tài liệu"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    )}
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DocumentList;
