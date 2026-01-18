import axios from 'axios';
import type {
    User,
    UserWithQuestions,
    UserCreate,
    UserUpdate,
    QuestionCreate,
    InitLoginResponse,
    LoginRequest,
    FileInfo,
    CaesarEncryptRequest,
    CaesarDecryptRequest,
    SteganoEmbedRequest,
    SteganoExtractRequest,
    CommandInfo,
} from '../types';

const api = axios.create({
    baseURL: 'http://localhost:8000/api',
    withCredentials: true,
});

export const authApi = {
    initLogin: (username: string) =>
        api.post<InitLoginResponse>('/auth/init-login', { username }),

    login: (data: LoginRequest) =>
        api.post<{ message: string; user: User }>('/auth/login', data),

    logout: () =>
        api.post<{ message: string }>('/auth/logout'),

    me: () =>
        api.get<User>('/auth/me'),
};

export const usersApi = {
    list: () =>
        api.get<User[]>('/users'),

    get: (id: string) =>
        api.get<UserWithQuestions>(`/users/${id}`),

    create: (data: UserCreate) =>
        api.post<User>('/users', data),

    update: (id: string, data: UserUpdate) =>
        api.put<User>(`/users/${id}`, data),

    updateQuestions: (id: string, questions: QuestionCreate[]) =>
        api.put<{ message: string }>(`/users/${id}/questions`, { questions }),

    delete: (id: string) =>
        api.delete<{ message: string }>(`/users/${id}`),

    getMe: () =>
        api.get<UserWithQuestions>('/users/me'),

    updateMyQuestions: (questions: QuestionCreate[]) =>
        api.put<{ message: string }>('/users/me/questions', { questions }),
};

export const caesarApi = {
    encrypt: (data: CaesarEncryptRequest) =>
        api.post<{ message: string }>('/caesar/encrypt', data),

    decrypt: (data: CaesarDecryptRequest) =>
        api.post<{ decrypted_text: string }>('/caesar/decrypt', data),
};

export const steganoApi = {
    embed: (data: SteganoEmbedRequest) =>
        api.post<{ message: string }>('/stegano/embed', data),

    extract: (data: SteganoExtractRequest) =>
        api.post<{ secret_message: string }>('/stegano/extract', data),
};

export const storageApi = {
    listFiles: (type: 'all' | 'caesar' | 'stegano' = 'all', search: string = '') =>
        api.get<{ files: FileInfo[]; total: number }>('/storage/files', {
            params: { type, search },
        }),

    deleteFile: (fileId: string) =>
        api.delete<{ message: string }>(`/storage/files/${fileId}`),
};

export const utilsApi = {
    getDateTime: () =>
        api.get<{ date: string; time: string; datetime: string; timezone: string }>('/utils/datetime'),

    getCommands: () =>
        api.get<{ commands: CommandInfo[] }>('/utils/commands'),
};

export default api;
