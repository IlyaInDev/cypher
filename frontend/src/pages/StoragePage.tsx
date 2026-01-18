import { useState, useEffect } from 'react';
import { storageApi } from '../api';
import type { FileInfo } from '../types';

export default function StoragePage() {
    const [files, setFiles] = useState<FileInfo[]>([]);
    const [type, setType] = useState<'all' | 'caesar' | 'stegano'>('all');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        loadFiles();
    }, [type, search]);

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(''), 10000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => setError(''), 10000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    const loadFiles = async () => {
        setLoading(true);
        try {
            const response = await storageApi.listFiles(type, search);
            setFiles(response.data.files);
        } catch (err) {
            console.error('Failed to load files:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (file: FileInfo) => {
        if (!confirm(`Удалить файл ${file.filename}?`)) return;

        try {
            await storageApi.deleteFile(file.id);
            setMessage('Файл удалён');
            loadFiles();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Ошибка удаления');
        }
    };

    const formatBytes = (bytes: number) => {
        if (bytes < 1024) return `${bytes} B`;
        return `${(bytes / 1024).toFixed(1)} KB`;
    };

    return (
        <div>
            <h1 className="page-title">Хранилище</h1>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <div className="card" style={{ marginBottom: 24 }}>
                <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 200 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: 'var(--text-secondary)' }}>
                            Поиск по имени
                        </label>
                        <input
                            type="text"
                            className="input"
                            value={search}
                            onChange={e => setSearch(e.target.value)}
                            placeholder="🔍 Поиск..."
                        />
                    </div>
                    <div style={{ minWidth: 150 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontSize: 14, color: 'var(--text-secondary)' }}>
                            Тип
                        </label>
                        <select
                            className="input select"
                            value={type}
                            onChange={e => setType(e.target.value as typeof type)}
                        >
                            <option value="all">Все</option>
                            <option value="caesar">Шифрование</option>
                            <option value="stegano">Стеганография</option>
                        </select>
                    </div>
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                {loading ? (
                    <div className="flex items-center justify-center" style={{ padding: 40 }}>
                        <div className="spinner" />
                    </div>
                ) : files.length === 0 ? (
                    <div className="text-center text-muted" style={{ padding: 40 }}>
                        Файлы не найдены
                    </div>
                ) : (
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Имя файла</th>
                                <th>Тип</th>
                                <th>Владелец</th>
                                <th>Размер</th>
                                <th>Дата</th>
                                <th style={{ width: 80 }}>🗑️</th>
                            </tr>
                        </thead>
                        <tbody>
                            {files.map(file => (
                                <tr key={file.id}>
                                    <td style={{ fontFamily: 'monospace' }}>{file.filename}</td>
                                    <td>
                                        <span className={`badge ${file.file_type === 'caesar' ? 'badge-admin' : 'badge-user'}`}>
                                            {file.file_type}
                                        </span>
                                    </td>
                                    <td>{file.owner_username}</td>
                                    <td>{formatBytes(file.size_bytes)}</td>
                                    <td>{new Date(file.created_at).toLocaleDateString()}</td>
                                    <td>
                                        <button
                                            className="btn btn-danger"
                                            style={{ padding: '6px 12px', fontSize: 12 }}
                                            onClick={() => handleDelete(file)}
                                        >
                                            🗑️
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="text-muted mt-4" style={{ fontSize: 14 }}>
                Всего файлов: {files.length}
            </div>
        </div>
    );
}
