import { useEffect, useState } from 'react';
import {
  TrendingUp,
  FileText,
  CheckCircle,
  Award,
  Zap,
  Target,
  Brain,
} from 'lucide-react';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import api from '../services/api';
import { useAuthStore } from '../stores/authStore';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

function AnalyticsPage() {
  const { user } = useAuthStore();
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/api/documents/analytics');
      setAnalytics(response.data.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="spinner w-10 h-10" />
      </div>
    );
  }

  const writingTrendData = {
    labels: analytics?.writingTrend?.map((d: any) => d._id) || [],
    datasets: [
      {
        label: 'Words Written',
        data: analytics?.writingTrend?.map((d: any) => d.wordsWritten) || [],
        fill: true,
        borderColor: '#06b6d4',
        backgroundColor: 'rgba(6, 182, 212, 0.1)',
        tension: 0.4,
        pointBackgroundColor: '#06b6d4',
        pointBorderColor: '#0f172a',
        pointBorderWidth: 2,
        pointRadius: 4,
        pointHoverRadius: 6,
      },
    ],
  };

  const suggestionAcceptanceData = {
    labels: ['Accepted', 'Dismissed'],
    datasets: [
      {
        data: [
          analytics?.documentStats?.acceptedSuggestions || 0,
          (analytics?.documentStats?.totalSuggestions || 0) -
            (analytics?.documentStats?.acceptedSuggestions || 0),
        ],
        backgroundColor: ['#10b981', '#64748b'],
        borderWidth: 0,
        cutout: '70%',
      },
    ],
  };

  const stats = [
    {
      icon: FileText,
      label: 'Total Documents',
      value: analytics?.documentStats?.totalDocuments || 0,
      color: 'primary',
      description: 'Your collection',
    },
    {
      icon: TrendingUp,
      label: 'Words Written',
      value: (analytics?.documentStats?.totalWords || 0).toLocaleString(),
      color: 'accent',
      description: 'Total word count',
    },
    {
      icon: CheckCircle,
      label: 'Suggestions Accepted',
      value: analytics?.documentStats?.acceptedSuggestions || 0,
      color: 'success',
      description: 'AI improvements applied',
    },
    {
      icon: Award,
      label: 'Avg. Readability',
      value: (analytics?.documentStats?.avgReadability || 0).toFixed(1),
      color: 'warning',
      description: 'Readability score',
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-text-primary mb-2">
              Analytics <span className="gradient-text">Overview</span>
            </h1>
            <p className="text-text-secondary text-lg">
              Track your writing progress and improvements
            </p>
          </div>
          <div className="flex items-center gap-3">
            <div className="px-4 py-2 rounded-xl bg-surface-800 border border-surface-700">
              <span className="text-sm text-text-muted">This month</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`stat-card ${stat.color} animate-slide-up`}
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-2xl bg-${stat.color}-500/20 flex items-center justify-center`}>
                <stat.icon className={`w-7 h-7 text-${stat.color}-400`} />
              </div>
              <div>
                <p className="text-sm text-text-secondary">{stat.label}</p>
                <p className="text-3xl font-bold text-text-primary">{stat.value}</p>
              </div>
            </div>
            <p className="text-xs text-text-muted mt-2">{stat.description}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Writing Trend */}
        <div className="card-hover animate-slide-up" style={{ animationDelay: '400ms' }}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-500/20 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary-400" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-text-primary">Writing Trend</h3>
                <p className="text-sm text-text-muted">Last 30 days</p>
              </div>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-success-500/10">
              <Target className="w-4 h-4 text-success-400" />
              <span className="text-sm text-success-400 font-medium">+12%</span>
            </div>
          </div>
          <div className="h-64">
            <Line
              data={writingTrendData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    display: false,
                  },
                },
                scales: {
                  x: {
                    grid: {
                      color: 'rgba(148, 163, 184, 0.05)',
                    },
                    ticks: {
                      color: '#64748b',
                    },
                  },
                  y: {
                    grid: {
                      color: 'rgba(148, 163, 184, 0.05)',
                    },
                    ticks: {
                      color: '#64748b',
                    },
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Suggestion Acceptance */}
        <div className="card-hover animate-slide-up" style={{ animationDelay: '500ms' }}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-accent-500/20 flex items-center justify-center">
              <Brain className="w-5 h-5 text-accent-400" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-text-primary">AI Suggestions</h3>
              <p className="text-sm text-text-muted">Acceptance rate</p>
            </div>
          </div>
          <div className="flex items-center justify-center h-64">
            <div className="w-52 h-52 relative">
              <Doughnut
                data={suggestionAcceptanceData}
                options={{
                  responsive: true,
                  maintainAspectRatio: true,
                  plugins: {
                    legend: {
                      display: false,
                    },
                  },
                  cutout: '70%',
                }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-text-primary">
                  {analytics?.documentStats?.totalSuggestions || 0}
                </span>
                <span className="text-sm text-text-muted">Total</span>
              </div>
            </div>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-success-500" />
              <span className="text-sm text-text-secondary">
                Accepted ({analytics?.documentStats?.acceptedSuggestions || 0})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-surface-600" />
              <span className="text-sm text-text-secondary">
                Dismissed {(analytics?.documentStats?.totalSuggestions || 0) - (analytics?.documentStats?.acceptedSuggestions || 0)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Info */}
      <div className="card-glow animate-slide-up" style={{ animationDelay: '600ms' }}>
        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500/20 to-accent-500/20 flex items-center justify-center">
              <Zap className="w-7 h-7 text-primary-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-text-primary">
                Your Plan: <span className="gradient-text capitalize">{(user?.subscription || 'Free')}</span>
              </h3>
              <p className="text-text-secondary">
                {user?.subscription === 'free'
                  ? 'Upgrade to unlock more features and AI capabilities'
                  : 'Enjoy full access to all features'}
              </p>
            </div>
          </div>
          {user?.subscription === 'free' && (
            <div className="lg:ml-auto">
              <button className="btn-primary group">
                <Zap className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>Upgrade to Pro</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AnalyticsPage;
