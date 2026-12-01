'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, User, Building2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthLayout } from '@/components/layout/MainLayout';
import { useAppStore } from '@/lib/store';
import { showToast } from '@/components/ui/Toast';
import { loginWithSql } from '@/app/actions';
import { MOCK_OWNER, MOCK_USER } from '@/lib/mockData';

export function LoginPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, setUserType } = useAppStore();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (!email.trim()) {
      setErrors({ email: 'Email is required' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrors({ email: 'Enter a valid email address' });
      return;
    }
    if (!password) {
      setErrors({ password: 'Password is required' });
      return;
    }

    setIsLoading(true);
    try {
      const result = await loginWithSql(email, password);
      if (result.error || !result.user) {
        setErrors({ form: result.error || 'Invalid credentials' });
        showToast(result.error || 'Login failed', 'error');
        return;
      }

      login(result.user);
      setUserType(result.user.type);
      showToast(`Welcome back, ${result.user.name}!`, 'success');
      router.push(
        callbackUrl !== '/' ? callbackUrl : result.user.type === 'owner' ? '/owner' : '/'
      );
      router.refresh();
    } catch {
      setErrors({ form: 'Login failed. Please try again.' });
      showToast('Login failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome Back" description="Sign in to your account to continue">
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {errors.form && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-sm text-red-700">
            {errors.form}
          </div>
        )}

        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          leftIcon={<Mail className="w-5 h-5 text-gray-400" />}
          autoComplete="email"
          required
        />

        <Input
          label="Password"
          type={showPassword ? 'text' : 'password'}
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          leftIcon={<Lock className="w-5 h-5 text-gray-400" />}
          rightIcon={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-gray-400 hover:text-gray-600 pointer-events-auto"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          }
          autoComplete="current-password"
          required
        />

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <span className="text-sm text-gray-600">Remember me</span>
          </label>
          <Link href="/forgot-password" className="text-sm font-medium text-blue-600 hover:text-blue-700">
            Forgot Password?
          </Link>
        </div>

        <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
          Sign In
        </Button>
      </form>

      <div className="mt-6 space-y-3">
        <p className="text-center text-sm text-gray-500">Quick Demo Access (password: password123)</p>
        <div className="grid grid-cols-2 gap-3">
          <Button
            type="button"
            variant="outline"
            leftIcon={<User className="w-4 h-4" />}
            onClick={() => {
              login(MOCK_USER);
              setUserType('user');
              showToast('Logged in as Demo User', 'success');
              router.push(callbackUrl);
              router.refresh();
            }}
          >
            Demo User
          </Button>
          <Button
            type="button"
            variant="outline"
            leftIcon={<Building2 className="w-4 h-4" />}
            onClick={() => {
              login(MOCK_OWNER);
              setUserType('owner');
              showToast('Logged in as Demo Owner', 'success');
              router.push('/owner');
              router.refresh();
            }}
          >
            Demo Owner
          </Button>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link href="/signup?type=user" className="text-sm font-medium text-blue-600 hover:text-blue-700">
          Don&apos;t have an account? Sign Up
        </Link>
      </div>
    </AuthLayout>
  );
}
