import { useState, useEffect } from 'react';
import { steganoApi } from '../api';

type Mode = 'embed' | 'extract';

export default function SteganoPage() {
    const [mode, setMode] = useState<Mode>('embed');
    const [containerText, setContainerText] = useState('');
    const [secretMessage, setSecretMessage] = useState('');
    const [filename, setFilename] = useState('');
    const [result, setResult] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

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

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setResult('');
        setLoading(true);

        try {
            if (mode === 'embed') {
                await steganoApi.embed({ container_text: containerText, secret_message: secretMessage, filename });
                setMessage('Секрет успешно спрятан');
                setContainerText('');
                setSecretMessage('');
                setFilename('');
            } else {
                const response = await steganoApi.extract({ filename });
                setResult(response.data.secret_message);
            }
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Произошла ошибка');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h1 className="page-title">Стеганография</h1>

            <div className="tabs">
                <button
                    className={`tab ${mode === 'embed' ? 'active' : ''}`}
                    onClick={() => { setMode('embed'); setResult(''); setError(''); setMessage(''); }}
                >
                    Спрятать секрет
                </button>
                <button
                    className={`tab ${mode === 'extract' ? 'active' : ''}`}
                    onClick={() => { setMode('extract'); setResult(''); setError(''); setMessage(''); }}
                >
                    Извлечь секрет
                </button>
            </div>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <div className="card">
                <form onSubmit={handleSubmit}>
                    {mode === 'embed' ? (
                        <>
                            <div className="form-group">
                                <label>Текст-контейнер (каждая строка = 1 бит)</label>
                                <textarea
                                    className="input textarea"
                                    value={containerText}
                                    onChange={e => setContainerText(e.target.value)}
                                    placeholder="Строка 1&#10;Строка 2&#10;Строка 3&#10;..."
                                    style={{ minHeight: 200 }}
                                    required
                                />
                                <small style={{ color: 'var(--text-muted)' }}>
                                    Нужно минимум 32 + (длина секрета × 8) строк
                                </small>
                            </div>
                            <div className="form-group">
                                <label>Секретное сообщение</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={secretMessage}
                                    onChange={e => setSecretMessage(e.target.value)}
                                    placeholder="Секретный текст"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Имя файла (без расширения)</label>
                                <input
                                    type="text"
                                    className="input"
                                    value={filename}
                                    onChange={e => setFilename(e.target.value)}
                                    placeholder="hidden_message"
                                    required
                                />
                            </div>
                        </>
                    ) : (
                        <div className="form-group">
                            <label>Имя файла</label>
                            <input
                                type="text"
                                className="input"
                                value={filename}
                                onChange={e => setFilename(e.target.value)}
                                placeholder="hidden_message"
                                required
                            />
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Обработка...' : mode === 'embed' ? 'Спрятать' : 'Извлечь'}
                    </button>
                </form>

                {result && (
                    <div style={{ marginTop: 24 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Извлечённый секрет:</label>
                        <div style={{
                            background: 'var(--bg-secondary)',
                            padding: 16,
                            borderRadius: 8,
                            fontFamily: 'monospace',
                            whiteSpace: 'pre-wrap',
                            wordBreak: 'break-all'
                        }}>
                            {result}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
