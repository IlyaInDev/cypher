import { useState, useEffect } from 'react';
import { utilsApi } from '../api';
import type { CommandInfo } from '../types';

type Tab = 'datetime' | 'commands';

export default function UtilsPage() {
    const [tab, setTab] = useState<Tab>('datetime');
    const [dateTime, setDateTime] = useState<{
        date: string;
        time: string;
        datetime: string;
        timezone: string;
    } | null>(null);
    const [commands, setCommands] = useState<CommandInfo[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (tab === 'datetime') {
            loadDateTime();
        } else {
            loadCommands();
        }
    }, [tab]);

    const loadDateTime = async () => {
        setLoading(true);
        try {
            const response = await utilsApi.getDateTime();
            setDateTime(response.data);
        } catch (err) {
            console.error('Failed to load datetime:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadCommands = async () => {
        setLoading(true);
        try {
            const response = await utilsApi.getCommands();
            setCommands(response.data.commands);
        } catch (err) {
            console.error('Failed to load commands:', err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h1 className="page-title">Инструменты</h1>

            <div className="tabs">
                <button
                    className={`tab ${tab === 'datetime' ? 'active' : ''}`}
                    onClick={() => setTab('datetime')}
                >
                    🕐 Дата и время
                </button>
                <button
                    className={`tab ${tab === 'commands' ? 'active' : ''}`}
                    onClick={() => setTab('commands')}
                >
                    📋 Команды
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center" style={{ height: 200 }}>
                    <div className="spinner" />
                </div>
            ) : tab === 'datetime' ? (
                <div className="card">
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 24 }}>
                        <div style={{ padding: 20, background: 'var(--bg-secondary)', borderRadius: 12, textAlign: 'center' }}>
                            <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 8 }}>Дата</div>
                            <div style={{ fontSize: 28, fontWeight: 600 }}>{dateTime?.date}</div>
                        </div>
                        <div style={{ padding: 20, background: 'var(--bg-secondary)', borderRadius: 12, textAlign: 'center' }}>
                            <div style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 8 }}>Время</div>
                            <div style={{ fontSize: 28, fontWeight: 600 }}>{dateTime?.time}</div>
                        </div>
                    </div>
                    <div style={{ marginTop: 24, padding: 16, background: 'var(--bg-tertiary)', borderRadius: 8, textAlign: 'center' }}>
                        <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Часовой пояс: </span>
                        <span style={{ fontWeight: 500 }}>{dateTime?.timezone}</span>
                    </div>
                    <div style={{ marginTop: 16, textAlign: 'center' }}>
                        <button className="btn btn-secondary" onClick={loadDateTime}>
                            🔄 Обновить
                        </button>
                    </div>
                </div>
            ) : (
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Команда</th>
                                <th>Эндпоинт</th>
                                <th>Метод</th>
                            </tr>
                        </thead>
                        <tbody>
                            {commands.map((cmd, i) => (
                                <tr key={i}>
                                    <td style={{ fontWeight: 500 }}>{cmd.name}</td>
                                    <td style={{ fontFamily: 'monospace', color: 'var(--text-muted)' }}>{cmd.endpoint}</td>
                                    <td>
                                        <span style={{
                                            padding: '4px 8px',
                                            borderRadius: 4,
                                            fontSize: 12,
                                            fontWeight: 600,
                                            background: cmd.method === 'GET' ? 'rgba(52, 199, 89, 0.15)' : 'rgba(250, 45, 85, 0.15)',
                                            color: cmd.method === 'GET' ? 'var(--success)' : 'var(--primary)'
                                        }}>
                                            {cmd.method}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
