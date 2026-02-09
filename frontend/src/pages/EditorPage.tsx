import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Placeholder from '@tiptap/extension-placeholder';
import toast from 'react-hot-toast';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  AlignLeft,
  Sparkles,
  Save,
  ArrowLeft,
  Wand2,
  RotateCcw,
  Check,
} from 'lucide-react';
import { useDocumentStore, Suggestion } from '../stores/documentStore';
import { SuggestionMark } from '../extensions/SuggestionMark';

interface HoveredSuggestion {
  suggestion: Suggestion;
  position: { x: number; y: number };
}

function EditorPage() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const {
    currentDocument,
    isLoading,
    isSaving,
    isAnalyzing,
    fetchDocument,
    createDocument,
    updateDocument,
    analyzeDocument,
    acceptSuggestion,
    rejectSuggestion,
    setCurrentDocument,
  } = useDocumentStore();

  const [title, setTitle] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [hoveredSuggestion, setHoveredSuggestion] = useState<HoveredSuggestion | null>(null);
  const autoSaveTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const isNewDocument = !documentId || documentId === 'new';

  useEffect(() => {
    if (!isNewDocument && documentId) {
      fetchDocument(documentId);
    }
    return () => {
      setCurrentDocument(null);
    };
  }, [documentId, fetchDocument, isNewDocument, setCurrentDocument]);

  useEffect(() => {
    if (currentDocument) {
      setTitle(currentDocument.title);
    }
  }, [currentDocument]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: 'Start writing something amazing...',
      }),
      SuggestionMark,
    ],
    content: currentDocument?.content || '',
    editorProps: {
      attributes: {
        class: 'tiptap prose prose-invert max-w-none focus:outline-none min-h-[500px]',
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      setHoveredSuggestion(null);
      
      if (currentDocument && !isNewDocument) {
        const content = currentEditor.getHTML();
        if (autoSaveTimeoutRef.current) {
          clearTimeout(autoSaveTimeoutRef.current);
        }
        autoSaveTimeoutRef.current = setTimeout(() => {
          handleSave(content);
        }, 1000);
      }
    },
  });

  // Apply suggestions as highlights when document is analyzed
  const applyHighlights = useCallback(() => {
    if (!editor || !currentDocument?.suggestions) return;

    const suggestions = currentDocument.suggestions.filter(s => !s.accepted && !s.rejected);
    if (suggestions.length === 0) return;

    // Clear existing suggestions
    editor.commands.unsetAllSuggestions();

    // Apply each suggestion as a mark
    // Note: In a full implementation, we'd need to find the exact text position
    // For now, we'll rely on the side panel
  }, [editor, currentDocument]);

  useEffect(() => {
    applyHighlights();
  }, [currentDocument?.suggestions, applyHighlights]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const target = e.target as HTMLElement;
    if (!target.classList.contains('suggestion-mark')) {
      setHoveredSuggestion(null);
      return;
    }

    const rect = target.getBoundingClientRect();
    const suggestionId = target.getAttribute('data-suggestion-id');
    const suggestionType = target.getAttribute('data-suggestion-type');
    const suggestionOriginal = target.getAttribute('data-suggestion-original');
    const suggestionReplacement = target.getAttribute('data-suggestion-replacement');
    const suggestionExplanation = target.getAttribute('data-suggestion-explanation');
    const suggestionSeverity = target.getAttribute('data-suggestion-severity');

    if (!suggestionId || !currentDocument?.suggestions) return;

    const suggestion = currentDocument.suggestions.find(s => s.id === suggestionId);
    if (!suggestion) return;

    setHoveredSuggestion({
      suggestion,
      position: { x: rect.left + rect.width / 2, y: rect.top },
    });
  }, [currentDocument]);

  const applySuggestionToEditor = useCallback((suggestion: Suggestion) => {
    if (!editor || !suggestion.startIndex || !suggestion.endIndex) return;

    const from = suggestion.startIndex;
    const to = suggestion.endIndex;
    editor.chain()
      .focus()
      .deleteRange({ from, to })
      .insertContent(suggestion.replacement)
      .run();

    if (currentDocument) {
      acceptSuggestion(currentDocument.id, suggestion.id);
    }
    setHoveredSuggestion(null);
  }, [editor, currentDocument, acceptSuggestion]);

  const dismissSuggestion = useCallback((suggestionId: string) => {
    if (currentDocument) {
      rejectSuggestion(currentDocument.id, suggestionId);
    }
    setHoveredSuggestion(null);
  }, [currentDocument, rejectSuggestion]);

  const handleSave = async (content?: string) => {
    if (isNewDocument) {
      const doc = await createDocument(title || 'Untitled Document', content || editor?.getHTML() || '');
      navigate(`/editor/${doc.id}`, { replace: true });
    } else if (currentDocument) {
      await updateDocument(currentDocument.id, {
        title,
        content: content || editor?.getHTML() || '',
      });
    } else {
      toast.error('No document loaded');
    }
  };

  const handleAnalyze = async () => {
    if (!currentDocument) {
      if (isNewDocument) {
        const content = editor?.getHTML() || '';
        if (!content.trim()) {
          toast.error('Please write some content first');
          return;
        }
        const doc = await createDocument(title || 'Untitled Document', content);
        navigate(`/editor/${doc.id}`, { replace: true });
        toast.success('Document created! Click Analyze to check your content.');
      } else {
        toast.error('No document loaded');
      }
      return;
    }
    await analyzeDocument(currentDocument.id);
    setShowSuggestions(true);
  };

  const pendingSuggestions = currentDocument?.suggestions.filter(
    (s) => !s.accepted && !s.rejected
  ) || [];

  const stats = currentDocument?.analytics ? [
    { label: 'Words', value: currentDocument.analytics.wordCount, color: 'primary' },
    { label: 'Readability', value: currentDocument.analytics.readabilityLevel, color: 'accent' },
    { label: 'Sentiment', value: currentDocument.analytics.sentimentLabel, color: 'success' },
    { label: 'Issues', value: pendingSuggestions.length, color: pendingSuggestions.length > 0 ? 'warning' : 'success' },
  ] : [];

  if (!isNewDocument && isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="spinner w-10 h-10" />
      </div>
    );
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error':
        return 'red';
      case 'warning':
        return 'yellow';
      case 'info':
        return 'blue';
      default:
        return 'blue';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'grammar':
        return '📝';
      case 'spelling':
        return '✏️';
      case 'style':
        return '🎨';
      case 'clarity':
        return '💡';
      case 'tone':
        return '🎭';
      default:
        return '✨';
    }
  };

  return (
    <div className="flex h-full bg-background-950 relative" onMouseMove={handleMouseMove}>
      {/* Main Editor */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-surface-800/50 bg-surface-900/50 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/dashboard')}
              className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-surface-800 rounded-xl transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="relative">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onBlur={() => handleSave()}
                placeholder="Untitled Document"
                className="text-xl font-semibold bg-transparent text-text-primary placeholder-text-muted focus:outline-none pr-4"
              />
              {currentDocument && (
                <div className="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-2">
                  <span className={`badge ${currentDocument.status === 'published' ? 'badge-success' : 'badge-warning'}`}>
                    {currentDocument.status}
                  </span>
                </div>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing || isNewDocument}
              className="btn-secondary group"
            >
              <Wand2 className="w-4 h-4 group-hover:scale-110 transition-transform" />
              {isAnalyzing ? 'Analyzing...' : 'Analyze'}
            </button>
            <button
              onClick={() => handleSave()}
              disabled={isSaving}
              className="btn-primary"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-1 px-6 py-3 border-b border-surface-800/50 bg-surface-900/30">
          <button
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-surface-800 rounded-lg transition-all"
            title="Bold"
          >
            <Bold className="w-4 h-4" />
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-surface-800 rounded-lg transition-all"
            title="Italic"
          >
            <Italic className="w-4 h-4" />
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleStrike().run()}
            className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-surface-800 rounded-lg transition-all"
            title="Strikethrough"
          >
            <Underline className="w-4 h-4" />
          </button>
          <div className="w-px h-6 bg-surface-700 mx-2" />
          <button
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-surface-800 rounded-lg transition-all"
            title="Bullet List"
          >
            <List className="w-4 h-4" />
          </button>
          <button
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-surface-800 rounded-lg transition-all"
            title="Numbered List"
          >
            <ListOrdered className="w-4 h-4" />
          </button>
          <button
            onClick={() => editor?.chain().focus().setParagraph().run()}
            className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-surface-800 rounded-lg transition-all"
            title="Paragraph"
          >
            <AlignLeft className="w-4 h-4" />
          </button>
        </div>

        {/* Editor Content */}
        <div className="flex-1 overflow-auto p-8">
          <div className="max-w-4xl mx-auto">
            <div className="glass-card p-8 min-h-[600px]">
              <EditorContent editor={editor} />
            </div>
          </div>
        </div>
      </div>

      {/* Suggestions Panel */}
      <div
        className={`w-96 border-l border-surface-800/50 bg-gradient-to-b from-surface-900 to-background-950 flex flex-col transition-all duration-300 ${
          showSuggestions ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Panel Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-surface-800/50 bg-surface-900/50 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary-400" />
            </div>
            <h3 className="font-semibold text-text-primary">Writing Assistant</h3>
          </div>
          <button
            onClick={() => setShowSuggestions(false)}
            className="p-2 text-text-secondary hover:text-text-primary hover:bg-surface-800 rounded-lg transition-all"
          >
            <Sparkles className="w-5 h-5" />
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 p-4 border-b border-surface-800/50">
          {stats.map((stat) => (
            <div key={stat.label} className="glass-card p-3">
              <p className="text-xs text-text-muted uppercase tracking-wider">{stat.label}</p>
              <p className={`text-xl font-bold text-${stat.color}-400`}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Suggestions List */}
        <div className="flex-1 overflow-auto">
          {pendingSuggestions.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center h-full">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-success-500/10 to-primary-500/10 flex items-center justify-center mb-5 animate-float">
                <Sparkles className="w-10 h-10 text-success-400" />
              </div>
              <h4 className="text-lg font-semibold text-text-primary mb-2">
                Everything looks great! ✨
              </h4>
              <p className="text-text-secondary text-sm max-w-xs">
                Your text is clean and polished. Click "Analyze" to check for more improvements.
              </p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {pendingSuggestions.map((suggestion) => (
                <div
                  key={suggestion.id}
                  className="glass-card p-4 transition-all duration-200 hover:shadow-glow-sm"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{getTypeIcon(suggestion.type)}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`badge bg-${getSeverityColor(suggestion.severity)}-500/20 text-${getSeverityColor(suggestion.severity)}-300 border border-${getSeverityColor(suggestion.severity)}-500/30`}>
                          {suggestion.type}
                        </span>
                      </div>
                      <p className="text-sm text-text-secondary line-through decoration-red-500/70 mb-1">
                        {suggestion.original}
                      </p>
                      <p className="text-sm text-green-400 font-medium">
                        → {suggestion.replacement}
                      </p>
                      <p className="text-xs text-text-muted mt-2 mb-3">{suggestion.explanation}</p>
                      
                      {/* Apply/Dismiss buttons */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => applySuggestionToEditor(suggestion)}
                          className="flex-1 flex items-center justify-center gap-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs rounded-lg font-medium transition-all"
                        >
                          <Check className="w-3 h-3" />
                          Apply
                        </button>
                        <button
                          onClick={() => dismissSuggestion(suggestion.id)}
                          className="flex items-center justify-center gap-1 px-3 py-1.5 bg-surface-700 hover:bg-surface-600 text-text-secondary text-xs rounded-lg font-medium transition-all"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Dismiss
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tip */}
        <div className="p-4 border-t border-surface-800/50 bg-surface-900/30">
          <p className="text-xs text-text-muted text-center">
            💡 Click "Apply" to fix the issue or "Dismiss" to ignore
          </p>
        </div>
      </div>

      {/* Toggle Button */}
      {!showSuggestions && pendingSuggestions.length > 0 && (
        <button
          onClick={() => setShowSuggestions(true)}
          className="absolute right-4 bottom-6 p-4 bg-gradient-to-r from-primary-500 to-accent-500 hover:from-primary-600 hover:to-accent-600 text-white rounded-full shadow-glow-lg transition-all hover:scale-110"
        >
          <Sparkles className="w-5 h-5" />
          <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center font-bold">
            {pendingSuggestions.length}
          </span>
        </button>
      )}

      {/* Floating Tooltip for Suggestions */}
      {hoveredSuggestion && (
        <div
          className="fixed z-50 pointer-events-auto"
          style={{
            left: hoveredSuggestion.position.x,
            top: hoveredSuggestion.position.y - 10,
            transform: 'translate(-50%, -100%)',
          }}
        >
          <div className="bg-gray-900 border border-gray-700 rounded-xl shadow-2xl overflow-hidden animate-fade-in w-72">
            <div className="p-3">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-0.5 text-xs rounded-full bg-${getSeverityColor(hoveredSuggestion.suggestion.severity)}-500/20 text-${getSeverityColor(hoveredSuggestion.suggestion.severity)}-300 border border-${getSeverityColor(hoveredSuggestion.suggestion.severity)}-500/30`}>
                  {hoveredSuggestion.suggestion.type}
                </span>
              </div>
              <p className="text-sm text-gray-300 mb-3">{hoveredSuggestion.suggestion.explanation}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => applySuggestionToEditor(hoveredSuggestion.suggestion)}
                  className="flex-1 px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white text-sm rounded-lg font-medium transition-all"
                >
                  Apply
                </button>
                <button
                  onClick={() => dismissSuggestion(hoveredSuggestion.suggestion.id)}
                  className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 text-gray-300 text-sm rounded-lg font-medium transition-all"
                >
                  Dismiss
                </button>
              </div>
            </div>
            <div className="bg-gradient-to-r from-green-500/10 to-blue-500/10 px-3 py-2 border-t border-gray-800">
              <p className="text-xs text-gray-400">
                <span className="line-through decoration-red-500/50 mr-2">{hoveredSuggestion.suggestion.original}</span>
                <span className="text-green-400">→ {hoveredSuggestion.suggestion.replacement}</span>
              </p>
            </div>
          </div>
          {/* Arrow */}
          <div className="absolute left-1/2 -translate-x-1/2 top-full">
            <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-gray-900"></div>
          </div>
        </div>
      )}
    </div>
  );
}

export default EditorPage;
