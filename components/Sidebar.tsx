'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';

interface NavItem {
  name: string;
  href: string;
  requiresAuth: boolean;
}

const navigation: NavItem[] = [
  { name: 'Inicio de Sesión', href: '/login', requiresAuth: false },
  { name: 'Analizar Documento', href: '/analyze', requiresAuth: true },
  { name: 'Log de Eventos', href: '/history', requiresAuth: true },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { isAuthenticated, logout, role } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <div className="flex h-screen w-64 flex-col bg-gray-800 text-white">
      <div className="flex h-16 items-center justify-center border-b border-gray-700">
        <h1 className="text-xl font-bold">OneCore</h1>
      </div>
      <nav className="flex-1 space-y-1 px-2 py-4">
        {navigation.map((item) => {
          const isEnabled = !item.requiresAuth || isAuthenticated;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`
                block rounded-md px-3 py-2 text-sm font-medium transition-colors
                ${
                  !isEnabled
                    ? 'cursor-not-allowed text-gray-500 opacity-50'
                    : isActive
                    ? 'bg-gray-900 text-white'
                    : 'text-gray-300 hover:bg-gray-700 hover:text-white'
                }
              `}
              onClick={(e) => {
                if (!isEnabled) {
                  e.preventDefault();
                }
              }}
            >
              {item.name}
            </Link>
          );
        })}
      </nav>
      {isAuthenticated && (
        <div className="border-t border-gray-700 p-4">
          <div className="mb-2 text-xs text-gray-400">
            <div>Rol: {role}</div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      )}
    </div>
  );
}

