import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const LoginView: React.FC = () => {
  const { login } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('ana@veiculoshub.com.br');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = login(email, password);
    if (!res.ok) {
      setError(res.error ?? 'Falha ao entrar.');
      return;
    }
    setError('');
    showToast('Sessão iniciada com sucesso.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
      <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-8 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-black text-gray-800 tracking-wider">
            Veiculos<span className="text-brand-orange-dark">Hub</span>
          </h1>
          <p className="text-sm text-gray-500 mt-1">Acesse o painel da sua concessionária</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange"
              placeholder="voce@veiculoshub.com.br"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Senha
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">{error}</p>}

          <button
            type="submit"
            className="w-full bg-brand-orange text-white font-bold py-3 rounded-lg hover:bg-brand-orange-dark transition-colors"
          >
            Entrar
          </button>
        </form>

        <div className="text-xs text-gray-500 border-t border-gray-100 pt-4 space-y-1">
          <p className="font-semibold text-gray-600">Contas de demonstração (qualquer senha):</p>
          <p>ana@veiculoshub.com.br (Gerente)</p>
          <p>joao@veiculoshub.com.br (Consultor)</p>
          <p>admin@veiculoshub.com.br (Administrador)</p>
        </div>
      </div>
    </div>
  );
};

export default LoginView;
