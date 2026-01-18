export interface User {
    id: string;
    username: string;
    is_admin: boolean;
    created_at: string;
}

export interface Question {
    id: string;
    question: string;
}

export interface UserWithQuestions extends User {
    questions: Question[];
}

export interface QuestionCreate {
    question: string;
    answer: string;
}

export interface UserCreate {
    username: string;
    is_admin: boolean;
    questions: QuestionCreate[];
}

export interface UserUpdate {
    username?: string;
    is_admin?: boolean;
}

export interface InitLoginResponse {
    question_id: string;
    question: string;
}

export interface LoginRequest {
    username: string;
    question_id: string;
    answer: string;
}

export interface FileInfo {
    id: string;
    filename: string;
    file_type: 'caesar' | 'stegano';
    owner_id: string;
    owner_username: string;
    created_at: string;
    size_bytes: number;
}

export interface CaesarEncryptRequest {
    text: string;
    key: number;
    filename: string;
}

export interface CaesarDecryptRequest {
    filename: string;
    key: number;
}

export interface SteganoEmbedRequest {
    container_text: string;
    secret_message: string;
    filename: string;
}

export interface SteganoExtractRequest {
    filename: string;
}

export interface CommandInfo {
    name: string;
    endpoint: string;
    method: string;
}
