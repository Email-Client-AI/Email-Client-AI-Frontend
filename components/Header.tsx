/**
 * Header Component
 * 
 * Top navigation bar with app title, user info, and logout button
 */

'use client';

import { useAuthStore } from '@/lib/authStore';
import { useRouter } from 'next/navigation';

export default function Header() {
  const router = useRouter();
  const { user, logout } = useAuthStore();

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-4 lg:px-6">
      <div className="flex items-center space-x-3">
        <h1 className="text-2xl font-bold text-gray-900">📧 Email Client AI</h1>
      </div>

      <div className="flex items-center space-x-4">
        {user && (
          <div className="hidden sm:block text-sm text-gray-700">
            <span className="font-medium">{user.name}</span>
            <span className="text-gray-500 ml-2">({user.email})</span>
          </div>
        )}
        <button
          onClick={handleLogout}
          className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
        >
          Logout
        </button>
      </div>
    </header>
  );
}
