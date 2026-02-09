import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PenTool, Mail, Lock, Eye, EyeOff, ArrowRight, Sparkles } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { login, isLoading, error, clearError } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!email || !password) {
      toast.error('Please fill in all fields');
      return;
    }

    try {
      console.log('Login attempt for:', email);
      await login(email, password);
      console.log('Login successful!');
      toast.success('Welcome back! 👋');
    } catch (err) {
      console.error('Login failed:', err);
      // Error is handled by the store
    }
  };

  return (
    <div className="min-h-screen bg-background-950 flex hero-pattern">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md animate-fade-in">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="relative">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow-md">
                <PenTool className="w-7 h-7 text-white" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-success-500 rounded-full border-3 border-background-950" />
            </div>
            <div>
              <span className="text-3xl font-bold gradient-text">Lexio</span>
              <p className="text-xs text-text-muted">AI Writing Assistant</p>
            </div>
          </div>

          <div className="mb-8">
            <h1 className="text-4xl font-bold text-text-primary mb-3">
              Welcome back! 👋
            </h1>
            <p className="text-text-secondary text-lg">
              Sign in to continue improving your writing
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 rounded-xl bg-error-500/10 border border-error-500/20 text-error-400 text-sm animate-shake">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Email address
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-primary-400 transition-colors" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input pl-12 group-focus-within:ring-2 group-focus-within:ring-primary-500/20 transition-all"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Password
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-primary-400 transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input pl-12 pr-12 group-focus-within:ring-2 group-focus-within:ring-primary-500/20 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary transition-colors"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary w-full py-3.5 text-lg group"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="spinner w-5 h-5" />
                  Signing in...
                </span>
              ) : (
                <>
                  <span>Sign in</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-text-secondary">
            Don't have an account?{' '}
            <Link
              to="/register"
              className="text-primary-400 hover:text-primary-300 font-semibold inline-flex items-center gap-1 group"
            >
              Create one
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Hero */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-primary-500/5 to-accent-500/5 rounded-full blur-3xl" />
        </div>
        
        {/* Content */}
        <div className="relative max-w-lg text-center px-12">
          <div className="relative mb-10">
            <div className="w-32 h-32 mx-auto rounded-3xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow-lg animate-float">
              <Sparkles className="w-16 h-16 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 w-12 h-12 rounded-2xl bg-success-500/20 backdrop-blur-xl flex items-center justify-center animate-bounce-soft">
              <Sparkles className="w-6 h-6 text-success-400" />
            </div>
          </div>
          <h2 className="text-4xl font-bold text-text-primary mb-5 leading-tight">
            Write with <span className="gradient-text">confidence</span>
          </h2>
          <p className="text-xl text-text-secondary leading-relaxed">
            Get real-time grammar corrections, style suggestions, and readability analysis powered by advanced AI
          </p>
          
          {/* Features */}
          <div className="mt-12 grid grid-cols-2 gap-4">
            {[
              { icon: '✨', label: 'Grammar Check', desc: 'Real-time corrections' },
              { icon: '🎨', label: 'Style Tips', desc: 'Improve readability' },
              { icon: '📊', label: 'Analytics', desc: 'Track progress' },
              { icon: '🤖', label: 'AI Powered', desc: 'Smart suggestions' },
            ].map((feature, i) => (
              <div
                key={feature.label}
                className="p-4 rounded-2xl bg-surface-800/50 backdrop-blur-xl border border-surface-700/50 hover:border-primary-500/30 transition-all hover:scale-105"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <span className="text-2xl mb-2 block">{feature.icon}</span>
                <h3 className="font-semibold text-text-primary">{feature.label}</h3>
                <p className="text-xs text-text-muted">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
