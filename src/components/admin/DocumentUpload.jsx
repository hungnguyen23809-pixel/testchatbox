import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, FileText, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';
import { adminService } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

const DocumentUpload = ({ onUploadSuccess }) => {
    const [isDragging, setIsDragging] = useState(false);
    const [files, setFiles] = useState([]);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState(null);
    const fileInputRef = useRef(null);
    const { user } = useAuth();

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFiles(e.dataTransfer.files);
        }
    };

    const handleFileInput = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            handleFiles(e.target.files);
        }
    };

    const handleFiles = (fileList) => {
        const newFiles = Array.from(fileList).filter(file => {
            // Basic validation
            const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'application/msword'];
            return validTypes.includes(file.type) || file.name.endsWith('.txt') || file.name.endsWith('.md');
        });

        if (newFiles.length < fileList.length) {
            setError('Some files were skipped due to unsupported format. Please use PDF, DOCX, or TXT.');
        } else {
            setError(null);
        }

        setFiles(prev => [...prev, ...newFiles]);
    };

    const removeFile = (index) => {
        setFiles(prev => prev.filter((_, i) => i !== index));
    };

    const handleUpload = async () => {
        if (files.length === 0) return;

        setUploading(true);
        setError(null);

        try {
            // Upload files sequentially
            for (const file of files) {
                await adminService.uploadDocument(file);
            }

            setFiles([]);
            if (onUploadSuccess) onUploadSuccess();

        } catch (err) {
            console.error('Upload failed:', err);
            setError('Failed to upload one or more files. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="w-full space-y-4">
            <div
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer group
          ${isDragging
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-neutral-300 hover:border-primary-400 hover:bg-neutral-50'
                    }
        `}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    multiple
                    accept=".pdf,.docx,.doc,.txt,.md"
                    onChange={handleFileInput}
                />

                <div className="flex flex-col items-center gap-3">
                    <div className={`p-3 rounded-full transition-colors ${isDragging ? 'bg-primary-100 text-primary-600' : 'bg-neutral-100 text-neutral-500 group-hover:bg-primary-50 group-hover:text-primary-600'}`}>
                        <Upload size={24} />
                    </div>
                    <div>
                        <p className="font-medium text-neutral-900">Click hoặc kéo thả file để tải lên</p>
                        <p className="text-sm text-neutral-500 mt-1">PDF, DOCX, TXT (Tối đa 10MB)</p>
                    </div>
                </div>
            </div>

            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-lg border border-red-200"
                    >
                        <AlertCircle size={16} />
                        <span>{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {files.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="space-y-3"
                    >
                        <div className="flex justify-between items-center px-1">
                            <h3 className="text-sm font-medium text-neutral-700">File đã chọn ({files.length})</h3>
                            <button
                                onClick={() => setFiles([])}
                                className="text-neutral-400 hover:text-red-500 text-xs font-medium transition-colors"
                            >
                                Xóa tất cả
                            </button>
                        </div>

                        <div className="max-h-40 overflow-y-auto pr-2 space-y-2 custom-scrollbar">
                            {files.map((file, index) => (
                                <motion.div
                                    key={`${file.name}-${index}`}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 10 }}
                                    className="flex items-center justify-between bg-neutral-50 p-3 rounded-lg border border-neutral-200 group hover:border-neutral-300 transition-colors"
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="p-1.5 bg-white rounded border border-neutral-200 text-primary-600">
                                            <FileText size={14} />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-medium text-neutral-700 truncate">{file.name}</p>
                                            <p className="text-xs text-neutral-400">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                                        </div>
                                    </div>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); removeFile(index); }}
                                        className="p-1.5 text-neutral-400 hover:text-red-500 hover:bg-neutral-100 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                                    >
                                        <X size={14} />
                                    </button>
                                </motion.div>
                            ))}
                        </div>

                        <button
                            onClick={handleUpload}
                            disabled={uploading}
                            className="w-full mt-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm active:shadow-none active:scale-[0.99] disabled:opacity-50 disabled:pointer-events-none"
                        >
                            {uploading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Đang tải lên...
                                </>
                            ) : (
                                <>
                                    <Upload size={18} />
                                    Tải lên {files.length} File
                                </>
                            )}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default DocumentUpload;
