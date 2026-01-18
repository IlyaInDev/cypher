import { useState, useEffect } from 'react';
import { caesarApi } from '../api';

type Mode = 'encrypt' | 'decrypt';

export default function CaesarPage() {
    const [mode, setMode] = useState<Mode>('encrypt');
    const [text, setText] = useState('');
    const [key, setKey] = useState(3);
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
            if (mode === 'encrypt') {
                await caesarApi.encrypt({ text, key, filename });
                setMessage('Текст успешно зашифрован и сохранён');
                setText('');
                setFilename('');
            } else {
                const response = await caesarApi.decrypt({ filename, key });
                setResult(response.data.decrypted_text);
            }
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Произошла ошибка');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h1 className="page-title">Шифр Цезаря</h1>

            <div className="tabs">
                <button
                    className={`tab ${mode === 'encrypt' ? 'active' : ''}`}
                    onClick={() => { setMode('encrypt'); setResult(''); setError(''); setMessage(''); }}
                >
                    Шифрование
                </button>
                <button
                    className={`tab ${mode === 'decrypt' ? 'active' : ''}`}
                    onClick={() => { setMode('decrypt'); setResult(''); setError(''); setMessage(''); }}
                >
                    Расшифровка
                </button>
            </div>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <div className="card">
                <form onSubmit={handleSubmit}>
                    {mode === 'encrypt' ? (
                        <>
                            <div className="form-group">
                                <label>Текст для шифрования</label>
                                <textarea
                                    className="input textarea"
                                    value={text}
                                    onChange={e => setText(e.target.value)}
                                    placeholder="Введите текст..."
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
                                    placeholder="secret_message"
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
                                placeholder="secret_message"
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Ключ (сдвиг)</label>
                        <input
                            type="number"
                            className="input"
                            value={key}
                            onChange={e => setKey(parseInt(e.target.value) || 0)}
                            style={{ maxWidth: 120 }}
                        />
                    </div>

                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Обработка...' : mode === 'encrypt' ? 'Зашифровать' : 'Расшифровать'}
                    </button>
                </form>

                {result && (
                    <div style={{ marginTop: 24 }}>
                        <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Результат:</label>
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
