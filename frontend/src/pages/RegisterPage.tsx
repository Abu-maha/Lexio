import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PenTool, Mail, Lock, User, Eye, EyeOff, ArrowRight, Sparkles, CheckCircle } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';

function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const { register, isLoading, error, clearError } = useAuthStore();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    if (!name || !email || !password || !confirmPassword) {
      toast.error('Please fill in all fields');
      return;
    }

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    try {
      await register(email, password, name);
      toast.success('Account created successfully! 🎉');
    } catch (err) {
      // Error is handled by the store
    }
  };

  const passwordStrength = () => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    return strength;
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
              Create your account
            </h1>
            <p className="text-text-secondary text-lg">
              Start improving your writing with AI-powered assistance
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-4 rounded-xl bg-error-500/10 border border-error-500/20 text-error-400 text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Full name
              </label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-primary-400 transition-colors" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="input pl-12 group-focus-within:ring-2 group-focus-within:ring-primary-500/20 transition-all"
                  required
                />
              </div>
            </div>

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
              {/* Password strength indicator */}
              {password && (
                <div className="mt-2 flex gap-1">
                  {[1, 2, 3, 4].map((level) => (
                    <div
                      key={level}
                      className={`h-1.5 flex-1 rounded-full transition-colors ${
                        passwordStrength() >= level
                          ? passwordStrength() <= 1
                            ? 'bg-error-500'
                            : passwordStrength() <= 2
                            ? 'bg-warning-500'
                            : 'bg-success-500'
                          : 'bg-surface-700'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-text-secondary mb-2">
                Confirm password
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-primary-400 transition-colors" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`input pl-12 group-focus-within:ring-2 group-focus-within:ring-primary-500/20 transition-all ${
                    confirmPassword && password !== confirmPassword ? 'border-error-500' : ''
                  }`}
                  required
                />
              </div>
              {confirmPassword && password !== confirmPassword && (
                <p className="text-xs text-error-400 mt-1">Passwords do not match</p>
              )}
            </div>

            {/* Password requirements */}
            <div className="p-4 rounded-xl bg-surface-800/50 border border-surface-700/50">
              <p className="text-xs text-text-muted mb-2">Password requirements:</p>
              <div className="space-y-1">
                {[
                  { check: () => password.length >= 8, label: 'At least 8 characters' },
                  { check: () => /[A-Z]/.test(password), label: 'One uppercase letter' },
                  { check: () => /[0-9]/.test(password), label: 'One number' },
                  { check: () => /[^A-Za-z0-9]/.test(password), label: 'One special character' },
                ].map((req, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <CheckCircle className={`w-3 h-3 ${req.check() ? 'text-success-400' : 'text-text-muted'}`} />
                    <span className={req.check() ? 'text-text-secondary' : 'text-text-muted'}>
                      {req.label}
                    </span>
                  </div>
                ))}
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
                  Creating account...
                </span>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Create account</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-text-secondary">
            Already have an account?{' '}
            <Link
              to="/login"
              className="text-primary-400 hover:text-primary-300 font-semibold inline-flex items-center gap-1 group"
            >
              Sign in
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Hero */}
      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent-500/10 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-float" style={{ animationDelay: '2s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-accent-500/5 to-primary-500/5 rounded-full blur-3xl" />
        </div>
        
        {/* Content */}
        <div className="relative max-w-lg text-center px-12">
          <div className="relative mb-10">
            <div className="w-32 h-32 mx-auto rounded-3xl bg-gradient-to-br from-accent-500 to-primary-500 flex items-center justify-center shadow-glow-lg animate-float">
              <Sparkles className="w-16 h-16 text-white" />
            </div>
            <div className="absolute -top-2 -left-2 w-12 h-12 rounded-2xl bg-primary-500/20 backdrop-blur-xl flex items-center justify-center animate-bounce-soft">
              <Sparkles className="w-6 h-6 text-primary-400" />
            </div>
          </div>
          <h2 className="text-4xl font-bold text-text-primary mb-5 leading-tight">
            Write <span className="gradient-text">better, faster</span>
          </h2>
          <p className="text-xl text-text-secondary leading-relaxed">
            Get instant feedback on grammar, style, and clarity with AI-powered suggestions
          </p>
          
          {/* Benefits */}
          <div className="mt-12 space-y-4">
            {[
              { icon: '🚀', title: 'Lightning Fast', desc: 'Real-time suggestions as you type' },
              { icon: '🎯', title: 'Highly Accurate', desc: 'Powered by advanced AI models' },
              { icon: '🔒', title: 'Private & Secure', desc: 'Your data stays yours' },
            ].map((benefit, i) => (
              <div
                key={benefit.title}
                className="flex items-center gap-4 p-4 rounded-2xl bg-surface-800/50 backdrop-blur-xl border border-surface-700/50 hover:border-accent-500/30 transition-all hover:scale-105"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                <span className="text-3xl">{benefit.icon}</span>
                <div className="text-left">
                  <h3 className="font-semibold text-text-primary">{benefit.title}</h3>
                  <p className="text-xs text-text-muted">{benefit.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
