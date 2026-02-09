import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Plus,
  FileText,
  Clock,
  TrendingUp,
  Search,
  Trash2,
  Edit,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useDocumentStore } from '../stores/documentStore';
import { useAuthStore } from '../stores/authStore';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

function DashboardPage() {
  const { documents = [], isLoading, fetchDocuments, deleteDocument } = useDocumentStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // Add a timeout to prevent infinite loading
  const [showLoadingTimeout, setShowLoadingTimeout] = useState(false);
  
  useEffect(() => {
    const loadDocuments = async () => {
      try {
        await fetchDocuments();
      } catch (error) {
        console.error('Failed to load documents:', error);
      }
    };
    loadDocuments();

    // Show timeout after 5 seconds
    const timeout = setTimeout(() => setShowLoadingTimeout(true), 5000);
    return () => clearTimeout(timeout);
  }, [fetchDocuments]);

  const handleSearch = async () => {
    try {
      await fetchDocuments(1, 10, search);
    } catch (error) {
      toast.error('Search failed');
    }
  };

  const handleDelete = async (documentId: string) => {
    if (window.confirm('Are you sure you want to delete this document?')) {
      try {
        await deleteDocument(documentId);
      } catch (error) {
        toast.error('Failed to delete document');
      }
    }
  };

  const filteredDocuments = documents.filter((doc) => {
    if (filter === 'all') return true;
    return doc.status === filter;
  });

  const totalWords = documents.reduce((acc, doc) => acc + (doc.wordCount ?? 0), 0);
  const publishedCount = documents.filter(d => d.status === 'published').length;
  const draftCount = documents.filter(d => d.status === 'draft').length;

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-4xl font-bold text-text-primary mb-2">
              Welcome back, <span className="gradient-text">{user?.name?.split(' ')[0]}! 👋</span>
            </h1>
            <p className="text-text-secondary text-lg">
              Ready to create something amazing today?
            </p>
          </div>
          <Link to="/editor/new" className="btn-primary group">
            <Plus className="w-5 h-5 group-hover:scale-110 transition-transform" />
            <span>New Document</span>
            <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="stat-card primary animate-slide-up" style={{ animationDelay: '0ms' }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500/20 to-primary-600/20 flex items-center justify-center">
              <FileText className="w-7 h-7 text-primary-400" />
            </div>
            <div>
              <p className="text-sm text-text-secondary">Total Documents</p>
              <p className="text-3xl font-bold text-text-primary">{documents.length}</p>
            </div>
          </div>
          <div className="absolute top-4 right-4 w-20 h-20 bg-primary-500/5 rounded-full" />
        </div>

        <div className="stat-card accent animate-slide-up" style={{ animationDelay: '100ms' }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent-500/20 to-accent-600/20 flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-accent-400" />
            </div>
            <div>
              <p className="text-sm text-text-secondary">Words Written</p>
              <p className="text-3xl font-bold text-text-primary">{totalWords.toLocaleString()}</p>
            </div>
          </div>
          <div className="absolute top-4 right-4 w-20 h-20 bg-accent-500/5 rounded-full" />
        </div>

        <div className="stat-card success animate-slide-up" style={{ animationDelay: '200ms' }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-success-500/20 to-success-600/20 flex items-center justify-center">
              <Edit className="w-7 h-7 text-success-400" />
            </div>
            <div>
              <p className="text-sm text-text-secondary">Published</p>
              <p className="text-3xl font-bold text-text-primary">{publishedCount}</p>
            </div>
          </div>
          <div className="absolute top-4 right-4 w-20 h-20 bg-success-500/5 rounded-full" />
        </div>

        <div className="stat-card warning animate-slide-up" style={{ animationDelay: '300ms' }}>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-warning-500/20 to-warning-600/20 flex items-center justify-center">
              <Clock className="w-7 h-7 text-warning-400" />
            </div>
            <div>
              <p className="text-sm text-text-secondary">Drafts</p>
              <p className="text-3xl font-bold text-text-primary">{draftCount}</p>
            </div>
          </div>
          <div className="absolute top-4 right-4 w-20 h-20 bg-warning-500/5 rounded-full" />
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-6 animate-slide-up" style={{ animationDelay: '400ms' }}>
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Search your documents..."
            className="input pl-12"
          />
        </div>
        <div className="flex gap-2">
          {['all', 'draft', 'published', 'archived'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                filter === f
                  ? 'bg-primary-500/15 text-primary-400 border border-primary-500/30'
                  : 'bg-surface-800 text-text-secondary hover:bg-surface-hover border border-surface-700'
              }`}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Documents List */}
      {isLoading && !showLoadingTimeout ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center animate-pulse-soft">
              <Sparkles className="w-8 h-8 text-primary-400" />
            </div>
            <p className="text-text-secondary">Loading your documents...</p>
          </div>
        </div>
      ) : showLoadingTimeout ? (
        <div className="card text-center py-16 animate-scale-in">
          <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-warning-500/10 to-warning-500/10 flex items-center justify-center">
            <Clock className="w-12 h-12 text-warning-400" />
          </div>
          <h3 className="text-2xl font-bold text-text-primary mb-3">
            Taking too long...
          </h3>
          <p className="text-text-secondary mb-8 max-w-md mx-auto">
            There might be an issue loading your documents. Please try refreshing the page.
          </p>
          <button
            onClick={() => window.location.reload()}
            className="btn-primary"
          >
            Refresh Page
          </button>
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="card text-center py-16 animate-scale-in">
          <div className="w-24 h-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-primary-500/10 to-accent-500/10 flex items-center justify-center">
            <FileText className="w-12 h-12 text-primary-400" />
          </div>
          <h3 className="text-2xl font-bold text-text-primary mb-3">
            No documents yet
          </h3>
          <p className="text-text-secondary mb-8 max-w-md mx-auto">
            Create your first document to start improving your writing with AI-powered suggestions
          </p>
          <Link to="/editor/new" className="btn-primary">
            <Plus className="w-5 h-5" />
            Create Your First Document
          </Link>
        </div>
      ) : (
        <div className="space-y-4 animate-fade-in">
          {filteredDocuments.map((doc, index) => (
            <div
              key={doc.id}
              className="document-card group"
              onClick={() => navigate(`/editor/${doc.id}`)}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0 pr-4">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-semibold text-text-primary truncate group-hover:text-primary-400 transition-colors">
                      {doc.title}
                    </h3>
                    <span
                      className={`badge ${
                        doc.status === 'published'
                          ? 'badge-success'
                          : doc.status === 'archived'
                          ? 'badge'
                          : 'badge-warning'
                      }`}
                    >
                      {doc.status}
                    </span>
                  </div>
                  <p className="text-text-secondary text-sm line-clamp-2 mb-4">
                    {doc.plainText?.substring(0, 200) || 'No content yet...'}
                    {doc.plainText?.length > 200 ? '...' : ''}
                  </p>
                  <div className="flex items-center gap-4 text-sm text-text-muted">
                    <span className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4" />
                      {doc.updatedAt ? format(new Date(doc.updatedAt), 'MMM d, yyyy') : 'Unknown'}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-4 h-4" />
                      {(doc.wordCount ?? 0).toLocaleString()} words
                    </span>
                    <span className="flex items-center gap-1.5">
                      <TrendingUp className="w-4 h-4" />
                      {Math.ceil(doc.readingTime ?? doc.wordCount ?? 0 / 200)} min read
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-200">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/editor/${doc.id}`);
                    }}
                    className="p-2.5 text-text-secondary hover:text-text-primary hover:bg-surface-700 rounded-xl transition-all"
                  >
                    <Edit className="w-5 h-5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(doc.id);
                    }}
                    className="p-2.5 text-text-secondary hover:text-error-400 hover:bg-error-500/10 rounded-xl transition-all"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default DashboardPage;
