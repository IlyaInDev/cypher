import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersApi, utilsApi } from '../api';
import type { UserWithQuestions } from '../types';

interface QuestionWithConfirm {
    question: string;
    answer: string;
    confirmAnswer: string;
}

export default function ProfilePage() {
    const { user } = useAuth();
    const [profile, setProfile] = useState<UserWithQuestions | null>(null);
    const [dateTime, setDateTime] = useState<string>('');
    const [editing, setEditing] = useState(false);
    const [questions, setQuestions] = useState<QuestionWithConfirm[]>([
        { question: '', answer: '', confirmAnswer: '' },
        { question: '', answer: '', confirmAnswer: '' },
        { question: '', answer: '', confirmAnswer: '' },
    ]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadProfile();
        loadDateTime();
    }, []);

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

    const loadProfile = async () => {
        try {
            const response = await usersApi.getMe();
            setProfile(response.data);
        } catch (err) {
            console.error('Failed to load profile:', err);
        }
    };

    const loadDateTime = async () => {
        try {
            const response = await utilsApi.getDateTime();
            setDateTime(`${response.data.date} ${response.data.time} (${response.data.timezone})`);
        } catch (err) {
            console.error('Failed to load datetime:', err);
        }
    };

    const handleSaveQuestions = async () => {
        if (questions.some(q => !q.question || !q.answer || !q.confirmAnswer)) {
            setError('Заполните все поля');
            return;
        }

        for (let i = 0; i < questions.length; i++) {
            if (questions[i].answer !== questions[i].confirmAnswer) {
                setError(`Ответы на вопрос ${i + 1} не совпадают`);
                return;
            }
        }

        setLoading(true);
        setError('');
        setMessage('');

        try {
            await usersApi.updateMyQuestions(
                questions.map(q => ({ question: q.question, answer: q.answer }))
            );
            setMessage('Вопросы обновлены');
            setEditing(false);
            loadProfile();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Ошибка при сохранении');
        } finally {
            setLoading(false);
        }
    };

    const startEditing = () => {
        if (profile?.questions) {
            setQuestions(
                profile.questions.map(q => ({ question: q.question, answer: '', confirmAnswer: '' }))
            );
        }
        setEditing(true);
        setMessage('');
        setError('');
    };

    return (
        <div>
            <h1 className="page-title">Профиль</h1>

            <div className="card" style={{ marginBottom: 24 }}>
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h3>{user?.username}</h3>
                        <span className={`badge ${user?.is_admin ? 'badge-admin' : 'badge-user'}`} style={{ fontSize: 11 }}>
                            {user?.is_admin ? 'admin' : 'user'}
                        </span>
                    </div>
                    <div className="text-muted" style={{ fontSize: 14 }}>
                        🕐 {dateTime}
                    </div>
                </div>
            </div>

            <div className="card">
                <div className="flex justify-between items-center mb-4">
                    <h3>Контрольные вопросы</h3>
                    {!editing && (
                        <button className="btn btn-secondary" onClick={startEditing}>
                            Изменить
                        </button>
                    )}
                </div>

                {message && <div className="alert alert-success">{message}</div>}
                {error && <div className="alert alert-error">{error}</div>}

                {editing ? (
                    <div>
                        {questions.map((q, i) => (
                            <div key={i} style={{ marginBottom: 20, padding: 16, background: 'var(--bg-secondary)', borderRadius: 8 }}>
                                <div className="form-group">
                                    <label>Вопрос {i + 1}</label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={q.question}
                                        onChange={(e) => {
                                            const updated = [...questions];
                                            updated[i].question = e.target.value;
                                            setQuestions(updated);
                                        }}
                                        placeholder="Введите вопрос"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Ответ</label>
                                    <input
                                        type="password"
                                        className="input"
                                        value={q.answer}
                                        onChange={(e) => {
                                            const updated = [...questions];
                                            updated[i].answer = e.target.value;
                                            setQuestions(updated);
                                        }}
                                        placeholder="Введите ответ"
                                    />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Подтвердите ответ</label>
                                    <input
                                        type="password"
                                        className="input"
                                        value={q.confirmAnswer}
                                        onChange={(e) => {
                                            const updated = [...questions];
                                            updated[i].confirmAnswer = e.target.value;
                                            setQuestions(updated);
                                        }}
                                        placeholder="Повторите ответ"
                                    />
                                </div>
                            </div>
                        ))}
                        <div className="flex gap-2">
                            <button className="btn btn-secondary" onClick={() => setEditing(false)}>
                                Отмена
                            </button>
                            <button className="btn btn-primary" onClick={handleSaveQuestions} disabled={loading}>
                                {loading ? 'Сохранение...' : 'Сохранить'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div>
                        {profile?.questions.map((q, i) => (
                            <div key={q.id} style={{ marginBottom: 12, padding: 12, background: 'var(--bg-secondary)', borderRadius: 8 }}>
                                <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Вопрос {i + 1}</span>
                                <div style={{ fontWeight: 500 }}>{q.question}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
