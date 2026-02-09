import { create } from 'zustand';
import api from '../services/api';
import toast from 'react-hot-toast';

export interface Suggestion {
  id: string;
  type: 'grammar' | 'spelling' | 'style' | 'clarity' | 'tone' | 'passive' | 'readability';
  original: string;
  replacement: string;
  explanation: string;
  severity: 'error' | 'warning' | 'info';
  startIndex: number;
  endIndex: number;
  accepted: boolean;
  rejected: boolean;
}

export interface Analytics {
  wordCount: number;
  sentenceCount: number;
  paragraphCount: number;
  fleschKincaidScore: number;
  readabilityLevel: string;
  sentimentScore: number;
  sentimentLabel: 'positive' | 'negative' | 'neutral';
  toneAnalysis: {
    formal: number;
    casual: number;
    academic: number;
    professional: number;
  };
  passiveVoiceCount: number;
  suggestionsCount: {
    grammar: number;
    spelling: number;
    style: number;
    clarity: number;
    tone: number;
  };
  lastAnalyzed: string;
}

export interface Document {
  id: string;
  userId: string;
  title: string;
  content: string;
  plainText: string;
  suggestions: Suggestion[];
  analytics: Analytics;
  version: number;
  isPublic: boolean;
  tags: string[];
  wordCount: number;
  readingTime: number;
  status: 'draft' | 'published' | 'archived';
  createdAt: string;
  updatedAt: string;
}

interface DocumentState {
  documents: Document[];
  currentDocument: Document | null;
  isLoading: boolean;
  isSaving: boolean;
  isAnalyzing: boolean;
  error: string | null;

  // Actions
  fetchDocuments: (page?: number, limit?: number, search?: string) => Promise<void>;
  fetchDocument: (documentId: string) => Promise<void>;
  createDocument: (title?: string, content?: string) => Promise<Document>;
  updateDocument: (documentId: string, updates: Partial<Document>) => Promise<void>;
  deleteDocument: (documentId: string) => Promise<void>;
  analyzeDocument: (documentId: string) => Promise<void>;
  acceptSuggestion: (documentId: string, suggestionId: string) => Promise<void>;
  rejectSuggestion: (documentId: string, suggestionId: string) => Promise<void>;
  paraphraseText: (text: string, tone: string) => Promise<string>;
  setCurrentDocument: (document: Document | null) => void;
  clearError: () => void;
}

export const useDocumentStore = create<DocumentState>((set) => ({
  documents: [],
  currentDocument: null,
  isLoading: false,
  isSaving: false,
  isAnalyzing: false,
  error: null,

  fetchDocuments: async (page = 1, limit = 10, search = '') => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams({ page: page.toString(), limit: limit.toString() });
      if (search) params.append('search', search);
      
      const response = await api.get(`/api/documents?${params.toString()}`);
      set({
        documents: response.data.data.documents || [],
        isLoading: false,
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch documents';
      console.error('Failed to fetch documents:', error);
      set({ error: message, isLoading: false, documents: [] });
      // Don't throw - allow the UI to handle empty state
    }
  },

  fetchDocument: async (documentId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.get(`/api/documents/${documentId}`);
      set({
        currentDocument: response.data.data.document,
        isLoading: false,
      });
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to fetch document';
      set({ error: message, isLoading: false });
      throw error;
    }
  },

  createDocument: async (title = 'Untitled Document', content = '') => {
    set({ isSaving: true, error: null });
    console.log('Creating document:', { title, contentLength: content?.length });
    try {
      const response = await api.post('/api/documents', { title, content });
      console.log('Document created response:', response.data);
      const newDocument = response.data.data.document;
      
      set((state) => ({
        documents: [newDocument, ...state.documents],
        currentDocument: newDocument,
        isSaving: false,
      }));
      
      toast.success('Document created');
      return newDocument;
    } catch (error: any) {
      console.error('Failed to create document:', error);
      const message = error.response?.data?.message || error.message || 'Failed to create document';
      set({ error: message, isSaving: false });
      toast.error(message);
      throw error;
    }
  },

  updateDocument: async (documentId, updates) => {
    set({ isSaving: true, error: null });
    console.log('Updating document:', documentId, updates);
    try {
      console.log('Making API request to:', `/api/documents/${documentId}`);
      const response = await api.put(`/api/documents/${documentId}`, updates);
      console.log('Document updated response:', response.status, response.data);
      const updatedDocument = response.data.data.document;
      
      set((state) => ({
        documents: state.documents.map((doc) =>
          doc.id === documentId ? updatedDocument : doc
        ),
        currentDocument:
          state.currentDocument?.id === documentId
            ? updatedDocument
            : state.currentDocument,
        isSaving: false,
      }));
      
      toast.success('Document saved');
    } catch (error: any) {
      console.error('Failed to save document - Full error:', error);
      console.error('Error response:', error.response);
      console.error('Error message:', error.message);
      const message = error.response?.data?.message || error.message || 'Failed to save document';
      set({ error: message, isSaving: false });
      toast.error(message);
      throw error;
    }
  },

  deleteDocument: async (documentId) => {
    set({ error: null });
    try {
      await api.delete(`/api/documents/${documentId}`);
      
      set((state) => ({
        documents: state.documents.filter((doc) => doc.id !== documentId),
        currentDocument:
          state.currentDocument?.id === documentId ? null : state.currentDocument,
      }));
      
      toast.success('Document deleted');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to delete document';
      set({ error: message });
      throw error;
    }
  },

  analyzeDocument: async (documentId) => {
    set({ isAnalyzing: true, error: null });
    const loadingToast = toast.loading('Analyzing document...');
    console.log('Analyzing document:', documentId);
    
    try {
      console.log('Making API request to:', `/api/documents/${documentId}/analyze`);
      const response = await api.post(`/api/documents/${documentId}/analyze`);
      console.log('Analysis response received:', response.status, response.data);
      const { suggestions, analytics } = response.data.data;
      
      set((state) => ({
        currentDocument: state.currentDocument
          ? {
              ...state.currentDocument,
              suggestions,
              analytics,
            }
          : null,
        isAnalyzing: false,
      }));
      
      toast.dismiss(loadingToast);
      toast.success(`Found ${suggestions.length} suggestions`);
    } catch (error: any) {
      console.error('Failed to analyze document - Full error:', error);
      console.error('Error name:', error.name);
      console.error('Error message:', error.message);
      console.error('Error code:', error.code);
      console.error('Error request:', error.request?._hasError ? 'Request failed' : 'Request made');
      if (error.response) {
        console.error('Response status:', error.response.status);
        console.error('Response data:', error.response.data);
      } else if (error.request) {
        console.error('No response received - backend may be down');
        console.error('Request URL:', error.request._url);
      }
      toast.dismiss(loadingToast);
      const message = error.response?.data?.message || error.message || 'Failed to analyze document - check if backend is running';
      set({ error: message, isAnalyzing: false });
      toast.error(message);
      throw error;
    }
  },

  acceptSuggestion: async (documentId: string, suggestionId: string) => {
    try {
      const response = await api.post(
        `/api/documents/${documentId}/suggestions/${suggestionId}/accept`
      );
      const { document } = response.data.data;
      
      set((state) => ({
        currentDocument:
          state.currentDocument?.id === documentId ? document : state.currentDocument,
      }));
      
      toast.success('Suggestion applied');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to apply suggestion';
      toast.error(message);
      throw error;
    }
  },

  rejectSuggestion: async (documentId, suggestionId) => {
    try {
      const response = await api.post(
        `/api/documents/${documentId}/suggestions/${suggestionId}/reject`
      );
      const { suggestion } = response.data.data;
      
      set((state) => ({
        currentDocument: state.currentDocument
          ? {
              ...state.currentDocument,
              suggestions: state.currentDocument.suggestions.map((s) =>
                s.id === suggestionId ? suggestion : s
              ),
            }
          : null,
      }));
      
      toast.success('Suggestion dismissed');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to dismiss suggestion';
      toast.error(message);
      throw error;
    }
  },

  paraphraseText: async (text, tone) => {
    try {
      const response = await api.post('/api/documents/paraphrase', { text, tone });
      return response.data.data.paraphrase.paraphrased;
    } catch (error: any) {
      const message = error.response?.data?.message || 'Failed to paraphrase text';
      toast.error(message);
      throw error;
    }
  },

  setCurrentDocument: (document) => set({ currentDocument: document }),
  
  clearError: () => set({ error: null }),
}));
