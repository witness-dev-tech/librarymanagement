import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Library, User, Lock, Loader2, AlertCircle } from 'lucide-react';
import api from '../apiAxios/apiAxios';

const Login = () => {
    const [form, setForm] = useState({ UserName: '', Password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            const res = await api.post('/login', form);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid username or password validation credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 space-y-6 relative overflow-hidden">
                
                {/* Visual Top Highlight Bar */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600" />

                {/* LMS Identity Header Unit */}
                <div className="flex flex-col items-center text-center space-y-2">
                    <div className="bg-indigo-50 p-3 rounded-2xl text-indigo-600 border border-indigo-100 shadow-sm">
                        <Library className="h-7 w-7" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Welcome Back</h2>
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-0.5">
                            Library Management System (LMS)
                        </p>
                    </div>
                </div>

                {/* Conditional Operational Alerts */}
                {error && (
                    <div className="flex items-start gap-2 bg-rose-50 text-rose-600 px-4 py-3 rounded-xl border border-rose-100 text-sm font-medium">
                        <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                        <span>{error}</span>
                    </div>
                )}

                {/* Authentication Submission Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                            System Username
                        </label>
                        <div className="relative">
                            <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <input 
                                type="text" 
                                required 
                                placeholder="Enter your credentials username"
                                value={form.UserName}
                                disabled={loading}
                                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700 disabled:opacity-60"
                                onChange={e => setForm({...form, UserName: e.target.value})} 
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                            Account Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <input 
                                type="password" 
                                required 
                                placeholder="••••••••"
                                value={form.Password}
                                disabled={loading}
                                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700 disabled:opacity-60"
                                onChange={e => setForm({...form, Password: e.target.value})} 
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Verifying Session...</span>
                            </>
                        ) : (
                            <span>Sign In to System</span>
                        )}
                    </button>
                </form>

                {/* Footer Portal Links */}
                <div className="pt-2 text-center border-t border-slate-100">
                    <p className="text-xs text-slate-400 font-medium">
                        Don't have an administration account?{' '}
                        <Link to="/register" className="text-indigo-600 font-bold hover:underline transition-colors">
                            Register here
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
};

export default Login;