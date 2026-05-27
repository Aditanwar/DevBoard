import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserPlus, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import Input from '../components/Input';
import Button from '../components/Button';

const Register = () => {
  const { register, user, error, setError } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    // Clear errors on mount
    setError(null);
    setLocalError('');

    // Redirect if already logged in
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate, setError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setError(null);

    const { name, email, password, confirmPassword } = formData;

    if (!name || !email || !password) {
      setLocalError('Please fill in all required fields');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters');
      return;
    }

    if (password !== confirmPassword) {
      setLocalError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      // Handled by context state
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex items-center justify-center font-sans grid-bg px-6">
      {/* Background radial glows */}
      <div className="absolute top-[20%] right-[20%] w-[40%] h-[40%] rounded-full glow-gradient-indigo z-0" />
      <div className="absolute bottom-[20%] left-[20%] w-[40%] h-[40%] rounded-full glow-gradient-purple z-0" />

      {/* Main card wrapper */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 100, damping: 20 }}
        className="w-full max-w-md glass-panel p-8 rounded-2xl border border-border z-10 relative"
      >
        {/* Back Link / Logo */}
        <div className="flex flex-col items-center mb-8 text-center">
          <div
            onClick={() => navigate('/')}
            className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-accent-purple flex items-center justify-center text-white font-extrabold text-xl shadow-indigo-glow mb-4 cursor-pointer"
          >
            D
          </div>
          <h2 className="text-2xl font-extrabold text-zinc-100 tracking-tight font-sans">
            Create an account
          </h2>
          <p className="text-xs text-zinc-500 font-light mt-1.5">
            Join DevBoard today and start streamlining your sprint workflows
          </p>
        </div>

        {/* Auth Error Banner */}
        {(error || localError) && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mb-5 p-3.5 bg-accent-rose/10 border border-accent-rose/25 rounded-xl text-accent-rose text-xs font-semibold"
          >
            {localError || error}
          </motion.div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            id="reg-name"
            label="Full Name"
            placeholder="Jane Doe"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            required
            autoFocus
          />
          <Input
            id="reg-email"
            label="Email Address"
            type="email"
            placeholder="dev@example.com"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
          />
          <Input
            id="reg-pass"
            label="Password"
            type="password"
            placeholder="••••••••"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            required
          />
          <Input
            id="reg-confirm"
            label="Confirm Password"
            type="password"
            placeholder="••••••••"
            value={formData.confirmPassword}
            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
            required
          />

          <Button
            type="submit"
            className="w-full mt-2"
            loading={loading}
            icon={<ArrowRight size={16} />}
          >
            Get Started
          </Button>
        </form>

        {/* Bottom Switch Link */}
        <div className="mt-6 text-center text-xs font-medium text-zinc-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="text-primary hover:text-indigo-400 font-semibold transition-colors"
          >
            Sign in
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
