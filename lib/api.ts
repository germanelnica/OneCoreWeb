import axios, { AxiosInstance } from 'axios';

// API runs on HTTPS:57888 or HTTP:57889
// Default to HTTP for development to avoid self-signed certificate issues
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:57889/api';

// Types
export interface LoginRequest {
  username: string;
  role: 'admin' | 'user';
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  role: string;
}

export interface RefreshTokenRequest {
  token: string;
}

export interface AnalyzeDocumentRequest {
  file: File;
  documentType: 'Factura' | 'Información';
}

export interface InvoiceItem {
  quantity: number;
  description: string;
  unitPrice: number;
  total: number;
}

export interface InvoiceData {
  clientName?: string;
  clientAddress?: string;
  supplierName?: string;
  supplierAddress?: string;
  invoiceNumber?: string;
  invoiceDate?: string;
  items: InvoiceItem[];
  totalAmount?: number;
}

export interface InformationData {
  description?: string;
  summary?: string;
  sentiment?: string;
}

export interface AnalyzeDocumentResponse {
  documentType: string;
  fileUrl: string;
  s3Key: string;
  invoice?: InvoiceData;
  information?: InformationData;
}

export interface HistoryEventResponse {
  id: string;
  eventType: string;
  description: string;
  eventDate: string;
  userId?: string;
  additionalData?: Record<string, any>;
}

export interface HistoryQueryRequest {
  type?: string;
  from?: string;
  to?: string;
  text?: string;
  page?: number;
  pageSize?: number;
}

export interface HistoryQueryResponse {
  events: HistoryEventResponse[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add request interceptor to include token
    this.client.interceptors.request.use(
      (config) => {
        const token = this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Add response interceptor to handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        // Handle network errors (ERR_EMPTY_RESPONSE, etc.)
        if (!error.response) {
          console.error('Network error:', error.message);
          // If it's a network error, try to provide helpful message
          if (error.code === 'ERR_NETWORK' || error.code === 'ERR_EMPTY_RESPONSE') {
            error.message = 'No se pudo conectar con el servidor. Verifica que la API esté ejecutándose.';
          }
          return Promise.reject(error);
        }

        if (error.response?.status === 401) {
          // Token expired or invalid
          this.clearToken();
          if (typeof window !== 'undefined') {
            window.location.href = '/login';
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  private clearToken(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem('token');
    localStorage.removeItem('expiresAt');
    localStorage.removeItem('role');
  }

  setToken(token: string, expiresAt: string, role: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem('token', token);
    localStorage.setItem('expiresAt', expiresAt);
    localStorage.setItem('role', role);
  }

  getExpiresAt(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('expiresAt');
  }

  getRole(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('role');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  // Auth endpoints
  async login(request: LoginRequest): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/Auth/login', request);
    return response.data;
  }

  async refreshToken(token: string): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>('/Auth/refresh', { token });
    return response.data;
  }

  // Document endpoints
  async analyzeDocument(request: AnalyzeDocumentRequest): Promise<AnalyzeDocumentResponse> {
    const formData = new FormData();
    formData.append('file', request.file);
    formData.append('documentType', request.documentType);

    const response = await this.client.post<AnalyzeDocumentResponse>(
      '/documents/analyze',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response.data;
  }

  // History endpoints
  async queryEvents(request: HistoryQueryRequest): Promise<HistoryQueryResponse> {
    const params = new URLSearchParams();
    if (request.type) params.append('type', request.type);
    if (request.from) params.append('from', request.from);
    if (request.to) params.append('to', request.to);
    if (request.text) params.append('text', request.text);
    params.append('page', (request.page || 1).toString());
    params.append('pageSize', (request.pageSize || 50).toString());

    const response = await this.client.get<HistoryQueryResponse>(`/history?${params.toString()}`);
    return response.data;
  }

  async exportToExcel(request: HistoryQueryRequest): Promise<Blob> {
    const params = new URLSearchParams();
    if (request.type) params.append('type', request.type);
    if (request.from) params.append('from', request.from);
    if (request.to) params.append('to', request.to);
    if (request.text) params.append('text', request.text);
    params.append('page', (request.page || 1).toString());
    params.append('pageSize', (request.pageSize || 50).toString());

    const response = await this.client.get(`/history/export?${params.toString()}`, {
      responseType: 'blob',
    });
    return response.data;
  }
}

export const apiClient = new ApiClient();

