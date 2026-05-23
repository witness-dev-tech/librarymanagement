import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Library, ArrowLeft, FileQuestion, HelpCircle } from 'lucide-react';

const NotFound = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 space-y-6 text-center relative overflow-hidden">
                
                {/* Visual Top Highlight Accent Strip */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-indigo-600" />

                {/* Main 404 Illustration Graphic Node */}
                <div className="relative flex justify-center py-4">
                    <div className="bg-slate-50 p-6 rounded-3xl text-slate-400 border border-slate-100 shadow-inner relative">
                        <FileQuestion className="h-16 w-16 text-slate-300 stroke-[1.5]" />
                        <div className="absolute -top-1 -right-1 bg-indigo-50 p-1.5 rounded-xl text-indigo-600 border border-indigo-100 shadow-sm animate-pulse">
                            <HelpCircle className="h-4 w-4" />
                        </div>
                    </div>
                </div>

                {/* Typography Messaging Block */}
                <div className="space-y-2">
                    <h1 className="text-6xl font-black text-slate-800 tracking-tight">404</h1>
                    <div>
                        <h2 className="text-lg font-bold text-slate-700">Archived Record Not Found</h2>
                        <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mt-0.5">
                            Library Management System (LMS)
                        </p>
                    </div>
                    <p className="text-sm text-slate-500 max-w-xs mx-auto pt-1">
                        The catalog page, digital index, or operational directory pathway you are searching for does not exist or has been relocated.
                    </p>
                </div>

                {/* Operational Navigation Actions */}
                <div className="pt-2">
                    <button 
                        onClick={() => navigate('/dashboard')}
                        className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-xl font-semibold text-sm transition-all shadow-md shadow-indigo-600/10 flex items-center justify-center gap-2 active:scale-[0.98]"
                    >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Return to Dashboard</span>
                    </button>
                </div>

                {/* Footer Micro Identity Badge */}
                <div className="pt-4 text-center border-t border-slate-100 flex items-center justify-center gap-1.5 text-slate-300 text-xs font-medium">
                    <Library className="h-3.5 w-3.5" />
                    <span>LMS Central Directory Node</span>
                </div>

            </div>
        </div>
    );
};

export default NotFound;