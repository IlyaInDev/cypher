import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { usersApi } from '../api';
import type { UserWithQuestions } from '../types';

interface QuestionWithConfirm {
    question: string;
    answer: string;
    confirmAnswer: string;
}

export default function UserDetailPage() {
    const { userId } = useParams<{ userId: string }>();
    const navigate = useNavigate();

    const [user, setUser] = useState<UserWithQuestions | null>(null);
    const [loading, setLoading] = useState(true);
    const [editingUsername, setEditingUsername] = useState(false);
    const [editingQuestions, setEditingQuestions] = useState(false);
    const [newUsername, setNewUsername] = useState('');
    const [newIsAdmin, setNewIsAdmin] = useState(false);
    const [questions, setQuestions] = useState<QuestionWithConfirm[]>([]);
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        loadUser();
    }, [userId]);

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

    const loadUser = async () => {
        if (!userId) return;
        try {
            const response = await usersApi.get(userId);
            setUser(response.data);
            setNewUsername(response.data.username);
            setNewIsAdmin(response.data.is_admin);
        } catch (err) {
            console.error('Failed to load user:', err);
            navigate('/users');
        } finally {
            setLoading(false);
        }
    };

    const handleUpdateUser = async () => {
        if (!userId || !newUsername.trim()) {
            setError('Имя пользователя не может быть пустым');
            return;
        }

        setSaving(true);
        setError('');
        setMessage('');

        try {
            await usersApi.update(userId, { username: newUsername, is_admin: newIsAdmin });
            setMessage('Данные обновлены');
            setEditingUsername(false);
            loadUser();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Ошибка при сохранении');
        } finally {
            setSaving(false);
        }
    };

    const startEditingQuestions = () => {
        if (user?.questions) {
            setQuestions(
                user.questions.map(q => ({ question: q.question, answer: '', confirmAnswer: '' }))
            );
        }
        setEditingQuestions(true);
        setMessage('');
        setError('');
    };

    const handleUpdateQuestions = async () => {
        if (!userId) return;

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

        setSaving(true);
        setError('');
        setMessage('');

        try {
            await usersApi.updateQuestions(
                userId,
                questions.map(q => ({ question: q.question, answer: q.answer }))
            );
            setMessage('Вопросы обновлены');
            setEditingQuestions(false);
            loadUser();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Ошибка при сохранении');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center" style={{ height: 200 }}>
                <div className="spinner" />
            </div>
        );
    }

    if (!user) {
        return <div>Пользователь не найден</div>;
    }

    return (
        <div>
            <div className="flex items-center gap-4 mb-4">
                <button className="btn btn-secondary" onClick={() => navigate('/users')}>
                    ← Назад
                </button>
                <h1 className="page-title" style={{ marginBottom: 0 }}>Профиль пользователя</h1>
            </div>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            {/* User Info Card */}
            <div className="card" style={{ marginBottom: 24 }}>
                <div className="flex justify-between items-center mb-4">
                    <h3>Информация</h3>
                    {!editingUsername && (
                        <button className="btn btn-secondary" onClick={() => setEditingUsername(true)}>
                            Изменить
                        </button>
                    )}
                </div>

                {editingUsername ? (
                    <div>
                        <div className="form-group">
                            <label>Имя пользователя</label>
                            <input
                                type="text"
                                className="input"
                                value={newUsername}
                                onChange={(e) => setNewUsername(e.target.value)}
                            />
                        </div>
                        <div className="form-group">
                            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <input
                                    type="checkbox"
                                    checked={newIsAdmin}
                                    onChange={(e) => setNewIsAdmin(e.target.checked)}
                                />
                                Администратор
                            </label>
                        </div>
                        <div className="flex gap-2">
                            <button className="btn btn-secondary" onClick={() => {
                                setEditingUsername(false);
                                setNewUsername(user.username);
                                setNewIsAdmin(user.is_admin);
                            }}>
                                Отмена
                            </button>
                            <button className="btn btn-primary" onClick={handleUpdateUser} disabled={saving}>
                                {saving ? 'Сохранение...' : 'Сохранить'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div>
                        <div style={{ marginBottom: 12 }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Имя пользователя</span>
                            <div style={{ fontWeight: 500, fontSize: 18 }}>{user.username}</div>
                        </div>
                        <div style={{ marginBottom: 12 }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Роль</span>
                            <div>
                                <span className={`badge ${user.is_admin ? 'badge-admin' : 'badge-user'}`}>
                                    {user.is_admin ? 'Администратор' : 'Пользователь'}
                                </span>
                            </div>
                        </div>
                        <div>
                            <span style={{ color: 'var(--text-muted)', fontSize: 12 }}>Дата создания</span>
                            <div>{new Date(user.created_at).toLocaleString()}</div>
                        </div>
                    </div>
                )}
            </div>

            {/* Security Questions Card */}
            <div className="card">
                <div className="flex justify-between items-center mb-4">
                    <h3>Контрольные вопросы</h3>
                    {!editingQuestions && (
                        <button className="btn btn-secondary" onClick={startEditingQuestions}>
                            Изменить пароль
                        </button>
                    )}
                </div>

                {editingQuestions ? (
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
                                    <label>Новый ответ</label>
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
                            <button className="btn btn-secondary" onClick={() => setEditingQuestions(false)}>
                                Отмена
                            </button>
                            <button className="btn btn-primary" onClick={handleUpdateQuestions} disabled={saving}>
                                {saving ? 'Сохранение...' : 'Сохранить'}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div>
                        {user.questions.map((q, i) => (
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
