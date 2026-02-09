import { useState, useEffect } from 'react';
import {
  User,
  Bell,
  Shield,
  Palette,
  Moon,
  Sun,
  Monitor,
  Save,
  ChevronRight,
  Check,
} from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';

function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState('profile');
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [theme, setTheme] = useState(user?.preferences?.theme || 'system');
  const [autoSave, setAutoSave] = useState(user?.preferences?.autoSave ?? true);
  const [spellCheck, setSpellCheck] = useState(user?.preferences?.spellCheck ?? true);
  const [grammarCheck, setGrammarCheck] = useState(user?.preferences?.grammarCheck ?? true);
  const [styleCheck, setStyleCheck] = useState(user?.preferences?.styleCheck ?? true);
  const [toneDetection, setToneDetection] = useState(user?.preferences?.toneDetection ?? true);
  const [isSaving, setIsSaving] = useState(false);

  // Sync state with user data when it becomes available
  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setEmail(user.email || '');
      setTheme(user.preferences?.theme || 'system');
      setAutoSave(user.preferences?.autoSave ?? true);
      setSpellCheck(user.preferences?.spellCheck ?? true);
      setGrammarCheck(user.preferences?.grammarCheck ?? true);
      setStyleCheck(user.preferences?.styleCheck ?? true);
      setToneDetection(user.preferences?.toneDetection ?? true);
    }
  }, [user]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateUser({
        name,
        preferences: {
          theme,
          autoSave,
          spellCheck,
          grammarCheck,
          styleCheck,
          toneDetection,
          fontSize: user?.preferences?.fontSize || 16,
          fontFamily: user?.preferences?.fontFamily || 'Inter',
        },
      });
      
      toast.success('Settings saved successfully');
    } catch (error) {
      toast.error('Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'appearance', label: 'Appearance', icon: Palette },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const settingsSections = [
    {
      label: 'Auto-save',
      description: 'Automatically save your work as you type',
      checked: autoSave,
      onChange: setAutoSave,
    },
    {
      label: 'Spell checking',
      description: 'Get real-time spelling suggestions',
      checked: spellCheck,
      onChange: setSpellCheck,
    },
    {
      label: 'Grammar checking',
      description: 'Get real-time grammar suggestions',
      checked: grammarCheck,
      onChange: setGrammarCheck,
    },
    {
      label: 'Style suggestions',
      description: 'Improve your writing style',
      checked: styleCheck,
      onChange: setStyleCheck,
    },
    {
      label: 'Tone detection',
      description: 'Analyze the tone of your writing',
      checked: toneDetection,
      onChange: setToneDetection,
    },
  ];

  return (
    <div className="p-6 lg:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8 animate-fade-in">
        <h1 className="text-4xl font-bold text-text-primary mb-2">
          Settings <span className="gradient-text">& Preferences</span>
        </h1>
        <p className="text-text-secondary text-lg">
          Manage your account and customize your experience
        </p>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar */}
        <div className="lg:w-72 flex-shrink-0 animate-slide-up">
          <nav className="card p-2 space-y-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r from-primary-500/10 to-accent-500/10 text-text-primary border border-primary-500/20'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-800'
                }`}
              >
                <tab.icon className="w-5 h-5" />
                <span className="font-medium">{tab.label}</span>
                <ChevronRight className={`w-4 h-4 ml-auto transition-transform ${activeTab === tab.id ? 'rotate-90' : ''}`} />
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 animate-scale-in">
          <div className="card">
            {activeTab === 'profile' && (
              <div className="space-y-8">
                <div className="flex items-center gap-4 pb-6 border-b border-surface-700">
                  <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center shadow-glow-md">
                    <span className="text-2xl font-bold text-white">
                      {name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-text-primary">Profile Settings</h2>
                    <p className="text-text-secondary">Manage your personal information</p>
                  </div>
                </div>
                
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input"
                      placeholder="Your name"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-text-secondary mb-2">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input opacity-60 cursor-not-allowed"
                      placeholder="you@example.com"
                      disabled
                    />
                    <p className="text-xs text-text-muted mt-2 flex items-center gap-1">
                      <Shield className="w-3 h-3" />
                      Email cannot be changed for security reasons
                    </p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'appearance' && (
              <div className="space-y-8">
                <div className="pb-6 border-b border-surface-700">
                  <h2 className="text-xl font-semibold text-text-primary mb-2">Appearance</h2>
                  <p className="text-text-secondary">Customize how Lexio looks</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text-secondary mb-4">
                    Theme
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[
                      { value: 'light', label: 'Light', icon: Sun },
                      { value: 'dark', label: 'Dark', icon: Moon },
                      { value: 'system', label: 'System', icon: Monitor },
                    ].map((option) => (
                      <button
                        key={option.value}
                        onClick={() => setTheme(option.value as 'light' | 'dark' | 'system')}
                        className={`relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all duration-200 ${
                          theme === option.value
                            ? 'border-primary-500 bg-primary-500/5'
                            : 'border-surface-700 hover:border-surface-600'
                        }`}
                      >
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                          theme === option.value
                            ? 'bg-gradient-to-br from-primary-500/20 to-accent-500/20'
                            : 'bg-surface-800'
                        }`}>
                          <option.icon className={`w-6 h-6 ${
                            theme === option.value ? 'text-primary-400' : 'text-text-secondary'
                          }`} />
                        </div>
                        <span className={`font-medium ${
                          theme === option.value ? 'text-text-primary' : 'text-text-secondary'
                        }`}>
                          {option.label}
                        </span>
                        {theme === option.value && (
                          <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-primary-500 flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'notifications' && (
              <div className="space-y-8">
                <div className="pb-6 border-b border-surface-700">
                  <h2 className="text-xl font-semibold text-text-primary mb-2">Writing Assistance</h2>
                  <p className="text-text-secondary">Control how AI helps you write better</p>
                </div>
                
                <div className="space-y-4">
                  {settingsSections.map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between p-4 rounded-xl bg-surface-800/50 border border-surface-700/50 hover:border-surface-600 transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          item.checked
                            ? 'bg-primary-500/10'
                            : 'bg-surface-700'
                        }`}>
                          {item.checked ? (
                            <Check className="w-5 h-5 text-primary-400" />
                          ) : (
                            <div className="w-5 h-5 rounded-full border-2 border-text-muted" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium text-text-primary">{item.label}</p>
                          <p className="text-sm text-text-muted">{item.description}</p>
                        </div>
                      </div>
                      <button
                        onClick={() => item.onChange(!item.checked)}
                        className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
                          item.checked
                            ? 'bg-gradient-to-r from-primary-500 to-primary-600'
                            : 'bg-surface-700'
                        }`}
                      >
                        <span
                          className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-md ${
                            item.checked ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-8">
                <div className="pb-6 border-b border-surface-700">
                  <h2 className="text-xl font-semibold text-text-primary mb-2">Security</h2>
                  <p className="text-text-secondary">Keep your account secure</p>
                </div>
                
                <div className="p-6 rounded-2xl bg-gradient-to-br from-warning-500/10 to-orange-500/10 border border-warning-500/20">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-warning-500/20 flex items-center justify-center">
                      <Shield className="w-6 h-6 text-warning-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-text-primary mb-1">Coming Soon</h3>
                      <p className="text-text-secondary text-sm">
                        Password change, two-factor authentication, and session management 
                        features are currently under development.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Save Button */}
            <div className="mt-8 pt-6 border-t border-surface-700 flex justify-end">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="btn-primary"
              >
                {isSaving ? (
                  <span className="flex items-center gap-2">
                    <span className="spinner w-4 h-4" />
                    Saving...
                  </span>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SettingsPage;
