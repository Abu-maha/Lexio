import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { getSupabase } from '../config/database';
import { AuthRequest } from '../middleware/auth';
import { asyncHandler, ApiError } from '../middleware/errorHandler';
import claudeService from '../services/claudeService';
import logger from '../utils/logger';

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
  createdAt: string;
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

export const createDocument = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { title, content, tags } = req.body;

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  const supabase = getSupabase();
  const plainText = content?.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ') || '';
  const wordCount = plainText.split(/\s+/).filter((word: string) => word.length > 0).length;

  const documentId = uuidv4();

  const { data: document, error } = await supabase
    .from('documents')
    .insert({
      id: documentId,
      user_id: userId,
      title: title || 'Untitled Document',
      content: content || '',
      plain_text: plainText,
      word_count: wordCount,
      tags: tags || [],
      metadata: {
        device: req.headers['user-agent']?.split(' ')[0] || 'Unknown',
        browser: req.headers['user-agent'] || 'Unknown',
      },
    })
    .select()
    .single();

  if (error) {
    logger.error('Failed to create document:', error);
    throw new ApiError('Failed to create document', 500);
  }

  // Update user's document count
  await supabase.rpc('increment_documents_created', { user_id: userId });

  logger.info(`Document created: ${documentId} by user ${userId}`);

  res.status(201).json({
    success: true,
    message: 'Document created successfully',
    data: { document },
  });
});

export const getDocuments = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { page = 1, limit = 10, status, search } = req.query;

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  const supabase = getSupabase();
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const from = (pageNum - 1) * limitNum;
  const to = from + limitNum - 1;

  let query = supabase
    .from('documents')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .range(from, to)
    .order('updated_at', { ascending: false });

  if (status) {
    query = query.eq('status', status);
  }

  if (search) {
    query = query.ilike('title', `%${search}%`);
  }

  const { data: documents, error, count } = await query;

  if (error) {
    logger.error('Failed to fetch documents:', error);
    throw new ApiError('Failed to fetch documents', 500);
  }

  res.json({
    success: true,
    data: {
      documents: documents || [],
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: count || 0,
        pages: Math.ceil((count || 0) / limitNum),
      },
    },
  });
});

export const getDocument = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const documentId = req.params.id;

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  const supabase = getSupabase();

  const { data: document, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .eq('user_id', userId)
    .single();

  if (error || !document) {
    throw new ApiError('Document not found', 404);
  }

  res.json({
    success: true,
    data: { document },
  });
});

export const updateDocument = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const documentId = req.params.id;
  const { title, content, status, tags } = req.body;

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  const supabase = getSupabase();

  const updates: any = {
    updated_at: new Date().toISOString(),
  };

  if (title !== undefined) updates.title = title;
  if (content !== undefined) {
    updates.content = content;
    updates.plain_text = content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
    updates.word_count = updates.plain_text.split(/\s+/).filter((word: string) => word.length > 0).length;
  }
  if (status) updates.status = status;
  if (tags) updates.tags = tags;

  const { data: document, error } = await supabase
    .from('documents')
    .update(updates)
    .eq('id', documentId)
    .eq('user_id', userId)
    .select()
    .single();

  if (error) {
    logger.error('Failed to update document:', error);
    throw new ApiError('Failed to update document', 500);
  }

  logger.info(`Document updated: ${documentId} by user ${userId}`);

  res.json({
    success: true,
    message: 'Document updated successfully',
    data: { document },
  });
});

export const deleteDocument = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const documentId = req.params.id;

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  const supabase = getSupabase();

  const { error } = await supabase
    .from('documents')
    .delete()
    .eq('id', documentId)
    .eq('user_id', userId);

  if (error) {
    logger.error('Failed to delete document:', error);
    throw new ApiError('Failed to delete document', 500);
  }

  logger.info(`Document deleted: ${documentId} by user ${userId}`);

  res.json({
    success: true,
    message: 'Document deleted successfully',
  });
});

export const analyzeDocument = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const documentId = req.params.id;

  logger.info(`Analyzing document: ${documentId} for user: ${userId}`);

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  const supabase = getSupabase();

  const { data: document, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .eq('user_id', userId)
    .single();

  if (error || !document) {
    logger.error(`Document not found: ${documentId}`, error);
    throw new ApiError('Document not found', 404);
  }

  logger.info(`Document found, content length: ${document.plain_text?.length || 0}`);

  if (!document.plain_text || document.plain_text.trim().length === 0) {
    throw new ApiError('Document content is empty', 400);
  }

  try {
    logger.info(`Calling claudeService.analyzeText for document: ${documentId}`);
    const result = await claudeService.analyzeText(document.plain_text);
    logger.info(`Analysis complete, suggestions count: ${result.suggestions.length}`);

    // Transform suggestions to match database schema
    const suggestions = result.suggestions.map((s) => ({
      ...s,
      id: uuidv4(),
      accepted: false,
      rejected: false,
      createdAt: new Date().toISOString(),
    }));

    const updatedAnalytics = {
      ...result.analytics,
      suggestionsCount: {
        grammar: result.suggestions.filter((s) => s.type === 'grammar').length,
        spelling: result.suggestions.filter((s) => s.type === 'spelling').length,
        style: result.suggestions.filter((s) => s.type === 'style').length,
        clarity: result.suggestions.filter((s) => s.type === 'clarity').length,
        tone: result.suggestions.filter((s) => s.type === 'tone').length,
      },
      lastAnalyzed: new Date().toISOString(),
    };

    logger.info(`Updating document in database: ${documentId}`);
    const { data: updatedDoc, error: updateError } = await supabase
      .from('documents')
      .update({
        suggestions,
        analytics: updatedAnalytics,
        updated_at: new Date().toISOString(),
      })
      .eq('id', documentId)
      .eq('user_id', userId)
      .select()
      .single();

    if (updateError) {
      logger.error(`Failed to update document: ${documentId}`, updateError);
      throw updateError;
    }

    // Update user's words processed
    await supabase.rpc('increment_words_processed', {
      user_id: userId,
      words: document.word_count,
    });

    logger.info(`Document analyzed successfully: ${documentId}`);

    res.json({
      success: true,
      message: 'Document analyzed successfully',
      data: {
        suggestions,
        analytics: updatedAnalytics,
      },
    });
    
  } catch (error) {
    logger.error(`Document analysis failed: ${documentId}`, error);
    throw new ApiError('Failed to analyze document', 500);
  }
});

export const acceptSuggestion = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const documentId = req.params.id;
  const { suggestionId } = req.body;

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  const supabase = getSupabase();

  const { data: document, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .eq('user_id', userId)
    .single();

  if (error || !document) {
    throw new ApiError('Document not found', 404);
  }

  const suggestion = document.suggestions?.find((s: any) => s.id === suggestionId);
  if (!suggestion) {
    throw new ApiError('Suggestion not found', 404);
  }

  // Apply the fix
  const beforeText = document.plain_text.substring(0, suggestion.startIndex);
  const afterText = document.plain_text.substring(suggestion.endIndex);
  const newPlainText = beforeText + suggestion.replacement + afterText;

  // Mark suggestion as accepted
  const updatedSuggestions = document.suggestions?.map((s: any) =>
    s.id === suggestionId ? { ...s, accepted: true, rejected: false } : s
  );

  const { data: updatedDoc, error: updateError } = await supabase
    .from('documents')
    .update({
      plain_text: newPlainText,
      content: newPlainText,
      suggestions: updatedSuggestions,
      word_count: newPlainText.split(/\s+/).filter((word: string) => word.length > 0).length,
      updated_at: new Date().toISOString(),
    })
    .eq('id', documentId)
    .eq('user_id', userId)
    .select()
    .single();

  if (updateError) {
    throw updateError;
  }

  // Update user's AI suggestions count
  await supabase.rpc('increment_ai_suggestions_used', { user_id: userId });

  logger.info(`Suggestion accepted: ${suggestionId} in document ${documentId}`);

  res.json({
    success: true,
    message: 'Suggestion accepted and applied',
    data: {
      document: updatedDoc,
      appliedSuggestion: suggestion,
    },
  });
});

export const rejectSuggestion = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const documentId = req.params.id;
  const { suggestionId } = req.body;

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  const supabase = getSupabase();

  const { data: document, error } = await supabase
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .eq('user_id', userId)
    .single();

  if (error || !document) {
    throw new ApiError('Document not found', 404);
  }

  const updatedSuggestions = document.suggestions?.map((s: any) =>
    s.id === suggestionId ? { ...s, accepted: false, rejected: true } : s
  );

  const { data: updatedDoc, error: updateError } = await supabase
    .from('documents')
    .update({
      suggestions: updatedSuggestions,
      updated_at: new Date().toISOString(),
    })
    .eq('id', documentId)
    .eq('user_id', userId)
    .select()
    .single();

  if (updateError) {
    throw updateError;
  }

  const rejectedSuggestion = document.suggestions?.find((s: any) => s.id === suggestionId);

  logger.info(`Suggestion rejected: ${suggestionId} in document ${documentId}`);

  res.json({
    success: true,
    message: 'Suggestion rejected',
    data: { suggestion: rejectedSuggestion },
  });
});

export const paraphraseSelection = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { text, tone } = req.body;

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  if (!text || text.trim().length === 0) {
    throw new ApiError('Text is required', 400);
  }

  const result = await claudeService.paraphraseText(text, tone || 'professional');

  logger.info(`Text paraphrased by user ${userId}`);

  res.json({
    success: true,
    data: { paraphrase: result },
  });
});

export const getAnalytics = asyncHandler(async (req: AuthRequest, res: Response) => {
  const userId = req.userId;

  if (!userId) {
    throw new ApiError('Authentication required', 401);
  }

  const supabase = getSupabase();

  // Get user profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();

  if (profileError || !profile) {
    throw new ApiError('User not found', 404);
  }

  // Get document statistics using RPC
  const { data: docStats, error: docError } = await supabase
    .rpc('get_document_stats', { user_id: userId });

  if (docError) {
    logger.error('Failed to get document stats:', docError);
  }

  // Get writing trend (last 30 days)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data: writingTrend, error: trendError } = await supabase
    .from('documents')
    .select('created_at, word_count')
    .eq('user_id', userId)
    .gte('created_at', thirtyDaysAgo.toISOString())
    .order('created_at', { ascending: true });

  if (trendError) {
    logger.error('Failed to get writing trend:', trendError);
  }

  // Process writing trend data
  const trendByDay: { [key: string]: { documents: number; words: number } } = {};
  
  writingTrend?.forEach((doc: any) => {
    const date = new Date(doc.created_at).toISOString().split('T')[0];
    if (!trendByDay[date]) {
      trendByDay[date] = { documents: 0, words: 0 };
    }
    trendByDay[date].documents++;
    trendByDay[date].words += doc.word_count || 0;
  });

  const writingTrendData = Object.entries(trendByDay).map(([date, stats]) => ({
    _id: date,
    documentsCreated: stats.documents,
    wordsWritten: stats.words,
  }));

  res.json({
    success: true,
    data: {
      userStats: profile.usage,
      documentStats: docStats?.[0] || {
        totalDocuments: 0,
        totalWords: 0,
        avgReadability: 0,
        totalSuggestions: 0,
        acceptedSuggestions: 0,
      },
      writingTrend: writingTrendData,
      subscription: profile.subscription,
    },
  });
});
