import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api';
import './LoginPage.css';

type Step = 'username' | 'answer';

export default function LoginPage() {
    const [step, setStep] = useState<Step>('username');
    const [username, setUsername] = useState('');
    const [questionId, setQuestionId] = useState('');
    const [question, setQuestion] = useState('');
    const [answer, setAnswer] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleUsernameSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await authApi.initLogin(username);
            setQuestionId(response.data.question_id);
            setQuestion(response.data.question);
            setStep('answer');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Пользователь не найден');
        } finally {
            setLoading(false);
        }
    };

    const handleAnswerSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const response = await authApi.login({
                username,
                question_id: questionId,
                answer,
            });
            login(response.data.user);
            navigate('/profile');
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Неверный ответ');
        } finally {
            setLoading(false);
        }
    };

    const handleBack = () => {
        setStep('username');
        setAnswer('');
        setError('');
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <div className="login-header">
                    <h1 className="login-logo">🔐</h1>
                    <h2 className="login-title">Cypher</h2>
                    <p className="login-subtitle">Система безопасности</p>
                </div>

                {error && <div className="alert alert-error">{error}</div>}

                {step === 'username' ? (
                    <form onSubmit={handleUsernameSubmit}>
                        <div className="form-group">
                            <label>Имя пользователя</label>
                            <input
                                type="text"
                                className="input"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder="Введите имя"
                                required
                                autoFocus
                            />
                        </div>
                        <button type="submit" className="btn btn-primary login-btn" disabled={loading}>
                            {loading ? <span className="spinner" /> : 'Продолжить'}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleAnswerSubmit}>
                        <div className="question-box">
                            <span className="question-label">Контрольный вопрос:</span>
                            <span className="question-text">{question}</span>
                        </div>
                        <div className="form-group">
                            <label>Ответ</label>
                            <input
                                type="password"
                                className="input"
                                value={answer}
                                onChange={(e) => setAnswer(e.target.value)}
                                placeholder="Введите ответ"
                                required
                                autoFocus
                            />
                        </div>
                        <div className="login-actions">
                            <button type="button" className="btn btn-secondary" onClick={handleBack}>
                                Назад
                            </button>
                            <button type="submit" className="btn btn-primary" disabled={loading}>
                                {loading ? <span className="spinner" /> : 'Войти'}
                            </button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
