'use client';

import { Toaster, toast, ToastOptions } from 'react-hot-toast';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

const toastOptions: ToastOptions = {
  duration: 4000,
  position: 'top-right',
  style: {
    background: '#fff',
    color: '#1f2937',
    boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
    borderRadius: '12px',
    padding: '16px',
    minWidth: '300px',
    maxWidth: '450px',
  },
  iconTheme: {
    primary: '#3b82f6',
    secondary: '#fff',
  },
};

type ToastType = 'success' | 'error' | 'info' | 'warning';

export function showToast(message: string, typeOrOptions?: ToastType | { type?: ToastType; [key: string]: unknown }) {
  let type: ToastType = 'info';
  let options: Record<string, unknown> = {};

  if (typeof typeOrOptions === 'string') {
    type = typeOrOptions as ToastType;
  } else if (typeOrOptions && typeof typeOrOptions === 'object') {
    type = typeOrOptions.type || 'info';
    options = typeOrOptions;
  }

  const baseOptions = { ...toastOptions, ...options };

  switch (type) {
    case 'success':
      return toast.success(message, {
        ...baseOptions,
        iconTheme: {
          primary: '#10b981',
          secondary: '#fff',
        },
      });
    case 'error':
      return toast.error(message, {
        ...baseOptions,
        iconTheme: {
          primary: '#ef4444',
          secondary: '#fff',
        },
      });
    case 'warning':
      return toast(message, {
        ...baseOptions,
        icon: <AlertCircle className="w-5 h-5 text-amber-500" />,
        iconTheme: {
          primary: '#f59e0b',
          secondary: '#fff',
        },
      });
    default:
      return toast(message, baseOptions);
  }
}

export function showPromiseToast<T>(
  promise: Promise<T>,
  messages: {
    loading: string;
    success: string | ((data: T) => string);
    error: string | ((err: Error) => string);
  }
) {
  return toast.promise(promise, messages, toastOptions);
}

export function dismissToast(id?: string) {
  if (id) toast.dismiss(id);
  else toast.dismiss();
}

export function ToasterComponent() {
  return (
    <Toaster
      position="top-right"
      toastOptions={toastOptions}
      reverseOrder={false}
      gutter={16}
      containerStyle={{
        zIndex: 9999,
      }}
    />
  );
}