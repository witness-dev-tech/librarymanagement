import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Library, User, Lock, Loader2, AlertCircle, CheckCircle2 } from 'lucide-react';
import api from '../apiAxios/apiAxios';

const Createaccount = () => {
    const [form, setForm] = useState({ UserName: '', Password: '' });
    const [msg, setMsg] = useState({ type: '', text: '' });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg({ type: '', text: '' });
        setLoading(true);

        try {
            await api.post('/register', form);
            setMsg({ type: 'success', text: 'Administrative account created successfully! Redirecting to auth portal...' });
            setTimeout(() => navigate('/login'), 2000);
        } catch (err) {
            setMsg({ 
                type: 'error', 
                text: err.response?.data?.message || 'Registration dropped. Please verify system node endpoints.' 
            });
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 space-y-6 relative overflow-hidden">
                
                {/* Visual Top Highlight Accent Strip */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-emerald-500" />

                {/* LMS Identity Header Unit */}
                <div className="flex flex-col items-center text-center space-y-2">
                    <div className="bg-emerald-50 p-3 rounded-2xl text-emerald-600 border border-emerald-100 shadow-sm">
                        <Library className="h-7 w-7" />
                    </div>
                    <div>
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Create Admin Profile</h2>
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-0.5">
                            Library Management System (LMS)
                        </p>
                    </div>
                </div>

                {/* Dynamic Status Notifications Banner */}
                {msg.text && (
                    <div className={`flex items-start gap-2.5 px-4 py-3 rounded-xl text-sm font-medium border transition-all ${
                        msg.type === 'success' 
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                            : 'bg-rose-50 text-rose-600 border-rose-100'
                    }`}>
                        {msg.type === 'success' ? (
                            <CheckCircle2 className="h-4 w-4 flex-shrink-0 mt-0.5 animate-bounce" />
                        ) : (
                            <AlertCircle className="h-4 w-4 flex-shrink-0 mt-0.5" />
                        )}
                        <span>{msg.text}</span>
                    </div>
                )}

                {/* Account Registration Form */}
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
                                placeholder="Choose a secure username"
                                value={form.UserName}
                                disabled={loading}
                                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-emerald-500 transition-all outline-none text-slate-700 disabled:opacity-60"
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
                                placeholder="Create a strong password"
                                value={form.Password}
                                disabled={loading}
                                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-emerald-500 transition-all outline-none text-slate-700 disabled:opacity-60"
                                onChange={e => setForm({...form, Password: e.target.value})} 
                            />
                        </div>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 rounded-xl font-semibold text-sm transition-all shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2 active:scale-[0.98] disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="h-4 w-4 animate-spin" />
                                <span>Provisioning Account...</span>
                            </>
                        ) : (
                            <span>Register New Administrator</span>
                        )}
                    </button>
                </form>

                {/* Footer Redirection Desk */}
                <div className="pt-2 text-center border-t border-slate-100">
                    <p className="text-xs text-slate-400 font-medium">
                        Already registered into the database?{' '}
                        <Link to="/login" className="text-indigo-600 font-bold hover:underline transition-colors">
                            Log in here
                        </Link>
                    </p>
                </div>

            </div>
        </div>
    );
};

export default Createaccount;