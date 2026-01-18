import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { usersApi } from '../api';
import type { User } from '../types';

interface QuestionWithConfirm {
    question: string;
    answer: string;
    confirmAnswer: string;
}

const emptyQuestions: QuestionWithConfirm[] = [
    { question: '', answer: '', confirmAnswer: '' },
    { question: '', answer: '', confirmAnswer: '' },
    { question: '', answer: '', confirmAnswer: '' },
];

export default function UsersPage() {
    const navigate = useNavigate();
    const [users, setUsers] = useState<User[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [newUser, setNewUser] = useState({
        username: '',
        is_admin: false,
        questions: [...emptyQuestions],
    });

    useEffect(() => {
        loadUsers();
    }, []);

    useEffect(() => {
        if (message) {
            const timer = setTimeout(() => setMessage(''), 10000);
            return () => clearTimeout(timer);
        }
    }, [message]);

    useEffect(() => {
        if (error && !showModal) {
            const timer = setTimeout(() => setError(''), 10000);
            return () => clearTimeout(timer);
        }
    }, [error, showModal]);

    const loadUsers = async () => {
        try {
            const response = await usersApi.list();
            setUsers(response.data);
        } catch (err) {
            console.error('Failed to load users:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        setError('');

        if (!newUser.username) {
            setError('Введите имя пользователя');
            return;
        }

        if (newUser.questions.some(q => !q.question || !q.answer || !q.confirmAnswer)) {
            setError('Заполните все вопросы и ответы');
            return;
        }

        for (let i = 0; i < newUser.questions.length; i++) {
            if (newUser.questions[i].answer !== newUser.questions[i].confirmAnswer) {
                setError(`Ответы на вопрос ${i + 1} не совпадают`);
                return;
            }
        }

        try {
            await usersApi.create({
                username: newUser.username,
                is_admin: newUser.is_admin,
                questions: newUser.questions.map(q => ({ question: q.question, answer: q.answer })),
            });
            setMessage('Пользователь создан');
            setShowModal(false);
            setNewUser({ username: '', is_admin: false, questions: [...emptyQuestions] });
            loadUsers();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Ошибка создания');
        }
    };

    const handleDelete = async (id: string, username: string) => {
        if (!confirm(`Удалить пользователя ${username}?`)) return;

        try {
            await usersApi.delete(id);
            setMessage('Пользователь удалён');
            loadUsers();
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Ошибка удаления');
        }
    };

    const closeModal = () => {
        setShowModal(false);
        setError('');
        setNewUser({ username: '', is_admin: false, questions: [...emptyQuestions] });
    };

    if (loading) {
        return <div className="flex items-center justify-center" style={{ height: 200 }}><div className="spinner" /></div>;
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1 className="page-title" style={{ marginBottom: 0 }}>Пользователи</h1>
                <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                    + Добавить
                </button>
            </div>

            {message && <div className="alert alert-success">{message}</div>}
            {error && !showModal && <div className="alert alert-error">{error}</div>}

            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="table">
                    <thead>
                        <tr>
                            <th>Имя</th>
                            <th>Роль</th>
                            <th>Создан</th>
                            <th style={{ width: 100 }}>Действия</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user.id}>
                                <td style={{ fontWeight: 500 }}>{user.username}</td>
                                <td>
                                    <span className={`badge ${user.is_admin ? 'badge-admin' : 'badge-user'}`}>
                                        {user.is_admin ? 'admin' : 'user'}
                                    </span>
                                </td>
                                <td>{new Date(user.created_at).toLocaleDateString()}</td>
                                <td>
                                    <div className="flex gap-2">
                                        <button
                                            className="btn btn-secondary"
                                            style={{ padding: '6px 12px', fontSize: 12 }}
                                            onClick={() => navigate(`/users/${user.id}`)}
                                        >
                                            ✏️
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            style={{ padding: '6px 12px', fontSize: 12 }}
                                            onClick={() => handleDelete(user.id, user.username)}
                                        >
                                            🗑️
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={closeModal}>
                    <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520, maxHeight: '90vh', overflow: 'auto' }}>
                        <h2 className="modal-title">Новый пользователь</h2>

                        {error && <div className="alert alert-error">{error}</div>}

                        <div className="form-group">
                            <label>Имя пользователя</label>
                            <input
                                type="text"
                                className="input"
                                value={newUser.username}
                                onChange={e => setNewUser({ ...newUser, username: e.target.value })}
                                placeholder="username"
                            />
                        </div>

                        <div className="form-group">
                            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <input
                                    type="checkbox"
                                    checked={newUser.is_admin}
                                    onChange={e => setNewUser({ ...newUser, is_admin: e.target.checked })}
                                />
                                Администратор
                            </label>
                        </div>

                        {newUser.questions.map((q, i) => (
                            <div key={i} style={{ marginBottom: 12, padding: 12, background: 'var(--bg-secondary)', borderRadius: 8 }}>
                                <div className="form-group">
                                    <label>Вопрос {i + 1}</label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={q.question}
                                        onChange={e => {
                                            const updated = [...newUser.questions];
                                            updated[i].question = e.target.value;
                                            setNewUser({ ...newUser, questions: updated });
                                        }}
                                        placeholder="Вопрос"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Ответ</label>
                                    <input
                                        type="password"
                                        className="input"
                                        value={q.answer}
                                        onChange={e => {
                                            const updated = [...newUser.questions];
                                            updated[i].answer = e.target.value;
                                            setNewUser({ ...newUser, questions: updated });
                                        }}
                                        placeholder="Ответ"
                                    />
                                </div>
                                <div className="form-group" style={{ marginBottom: 0 }}>
                                    <label>Подтвердите ответ</label>
                                    <input
                                        type="password"
                                        className="input"
                                        value={q.confirmAnswer}
                                        onChange={e => {
                                            const updated = [...newUser.questions];
                                            updated[i].confirmAnswer = e.target.value;
                                            setNewUser({ ...newUser, questions: updated });
                                        }}
                                        placeholder="Повторите ответ"
                                    />
                                </div>
                            </div>
                        ))}

                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={closeModal}>
                                Отмена
                            </button>
                            <button className="btn btn-primary" onClick={handleCreate}>
                                Создать
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
