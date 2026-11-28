'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, User, Building2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { AuthLayout } from '@/components/layout/MainLayout';
import { useAppStore } from '@/lib/store';
import { showToast } from '@/components/ui/Toast';

export default function LoginPage() {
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
    if (!password) {
      setErrors({ password: 'Password is required' });
      return;
    }

    setIsLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const mockUser = {
        id: 'USR001',
        name: email.split('@')[0].charAt(0).toUpperCase() + email.split('@')[0].slice(1),
        email,
        phone: '+91 9876543210',
        type: 'user' as const,
      };
      
      login(mockUser);
      showToast('Welcome back!', 'success');
      router.push(callbackUrl);
      router.refresh();
    } catch (error) {
      setErrors({ form: 'Login failed. Please try again.' });
      showToast('Login failed', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      description="Sign in to your account to continue"
    >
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
              className="text-gray-400 hover:text-gray-600"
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

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-white text-gray-500">Or continue with</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" type="button" leftIcon={<Mail className="w-4 h-4" />}>
          Google
        </Button>
        <Button variant="outline" type="button" leftIcon={<User className="w-4 h-4" />}>
          Apple
        </Button>
      </div>

      <div className="mt-8">
        <Link href="/signup?type=user">
          <Button variant="ghost" className="w-full">
            Don't have an account? Sign Up
          </Button>
        </Link>
      </div>

      <div className="mt-6 space-y-3">
        <p className="text-center text-sm text-gray-500">Quick Demo Access</p>
        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            leftIcon={<User className="w-4 h-4" />}
            onClick={() => {
              const demoUser = {
                id: 'USR001',
                name: 'Demo User',
                email: 'user@demo.com',
                phone: '+91 9876543210',
                type: 'user' as const,
              };
              login(demoUser);
              showToast('Logged in as Demo User', 'success');
              router.push('/');
              router.refresh();
            }}
          >
            Login as User
          </Button>
          <Button
            variant="outline"
            leftIcon={<Building2 className="w-4 h-4" />}
            onClick={() => {
              const demoOwner = {
                id: 'OWN001',
                name: 'Demo Owner',
                email: 'owner@demo.com',
                phone: '+91 9876543210',
                type: 'owner' as const,
              };
              login(demoOwner);
              setUserType('owner');
              showToast('Logged in as Demo Owner', 'success');
              router.push('/owner');
              router.refresh();
            }}
          >
            Login as Owner
          </Button>
        </div>
      </div>
    </AuthLayout>
  );
}