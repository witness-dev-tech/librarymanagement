import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
    LayoutDashboard, 
    Users, 
    BookOpen, 
    ArrowLeftRight, 
    BarChart3, 
    LogOut, 
    User,
    Menu,
    X,
    Library
} from 'lucide-react';
import api from '../apiAxios/apiAxios';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [isOpen, setIsOpen] = useState(false);
    const user = JSON.parse(localStorage.getItem('user'));

    const handleLogout = async () => {
        try {
            await api.post('/logout');
            localStorage.removeItem('user');
            navigate('/login');
        } catch (err) {
            console.error("Logout failed", err);
        }
    };

    // Style helper for active states
    const getNavLinkClass = (path) => {
        const baseClass = "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200";
        return location.pathname === path 
            ? `${baseClass} bg-indigo-700 text-white shadow-inner scale-105` 
            : `${baseClass} text-indigo-100 hover:bg-indigo-500/50 hover:text-white`;
    };

    const getMobileNavLinkClass = (path) => {
        const baseClass = "flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition-all";
        return location.pathname === path 
            ? `${baseClass} bg-indigo-700 text-white shadow-md` 
            : `${baseClass} text-indigo-100 hover:bg-indigo-500/40`;
    };

    return (
        <nav className="bg-gradient-to-r from-indigo-600 to-indigo-800 shadow-xl border-b border-indigo-500/30 sticky top-0 z-50 backdrop-blur-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    
                    {/* Left: Brand Identity & Desktop Links */}
                    <div className="flex items-center gap-8">
                        <Link to="/dashboard" className="flex items-center gap-2 text-white font-black text-xl tracking-wider group">
                            <div className="bg-white/10 p-2 rounded-lg group-hover:bg-white/20 transition-all">
                                <Library className="h-6 w-6 text-indigo-200 group-hover:text-white transition-colors" />
                            </div>
                            <span className="bg-gradient-to-r from-white to-indigo-100 bg-clip-text text-transparent">
                                LMS Portal
                            </span>
                        </Link>

                        {/* Desktop Navigation Link Cluster */}
                        <div className="hidden md:flex items-center space-x-2">
                            <Link to="/dashboard" className={getNavLinkClass('/dashboard')}>
                                <LayoutDashboard className="h-4 w-4" /> Dashboard
                            </Link>
                            <Link to="/members" className={getNavLinkClass('/members')}>
                                <Users className="h-4 w-4" /> Members
                            </Link>
                            <Link to="/books" className={getNavLinkClass('/books')}>
                                <BookOpen className="h-4 w-4" /> Books
                            </Link>
                            <Link to="/borrow" className={getNavLinkClass('/borrow')}>
                                <ArrowLeftRight className="h-4 w-4" /> Borrow
                            </Link>
                            <Link to="/reports" className={getNavLinkClass('/reports')}>
                                <BarChart3 className="h-4 w-4" /> Reports
                            </Link>
                        </div>
                    </div>

                    {/* Right: User Profile Widget & Sign-out (Desktop) */}
                    <div className="hidden md:flex items-center gap-4">
                        <div className="flex items-center gap-2 bg-indigo-900/30 px-3 py-1.5 rounded-full border border-indigo-400/20">
                            <div className="bg-indigo-500 h-6 w-6 rounded-full flex items-center justify-center shadow-sm">
                                <User className="h-3.5 w-3.5 text-white" />
                            </div>
                            <span className="text-indigo-100 text-sm font-medium">
                                {user?.username || 'Admin'}
                            </span>
                        </div>
                        <button 
                            onClick={handleLogout} 
                            className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-all duration-200 hover:shadow-lg hover:shadow-rose-500/20 active:scale-95"
                        >
                            <LogOut className="h-4 w-4" />
                            Logout
                        </button>
                    </div>

                    {/* Hamburger Mobile Toggle Trigger Button */}
                    <div className="flex md:hidden">
                        <button
                            onClick={() => setIsOpen(!isOpen)}
                            type="button"
                            className="inline-flex items-center justify-center p-2 rounded-xl text-indigo-100 hover:text-white hover:bg-indigo-700 focus:outline-none transition-all"
                            aria-controls="mobile-menu"
                            aria-expanded="false"
                        >
                            <span className="sr-only">Open main menu</span>
                            {isOpen ? <X className="block h-6 w-6" /> : <Menu className="block h-6 w-6" />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Expanded Dropdown Menu Drawer */}
            <div className={`md:hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-screen opacity-100 visible' : 'max-h-0 opacity-0 invisible overflow-hidden'}`} id="mobile-menu">
                <div className="px-3 pt-2 pb-4 space-y-1.5 sm:px-4 bg-indigo-800/95 border-t border-indigo-700/50 backdrop-blur-lg">
                    <Link to="/dashboard" onClick={() => setIsOpen(false)} className={getMobileNavLinkClass('/dashboard')}>
                        <LayoutDashboard className="h-5 w-5" /> Dashboard
                    </Link>
                    <Link to="/members" onClick={() => setIsOpen(false)} className={getMobileNavLinkClass('/members')}>
                        <Users className="h-5 w-5" /> Members
                    </Link>
                    <Link to="/books" onClick={() => setIsOpen(false)} className={getMobileNavLinkClass('/books')}>
                        <BookOpen className="h-5 w-5" /> Books
                    </Link>
                    <Link to="/borrow" onClick={() => setIsOpen(false)} className={getMobileNavLinkClass('/borrow')}>
                        <ArrowLeftRight className="h-5 w-5" /> Borrow
                    </Link>
                    <Link to="/reports" onClick={() => setIsOpen(false)} className={getMobileNavLinkClass('/reports')}>
                        <BarChart3 className="h-5 w-5" /> Reports
                    </Link>
                    
                    <div className="pt-4 mt-4 border-t border-indigo-700/60 flex flex-col gap-3">
                        <div className="flex items-center gap-3 px-4 py-2 text-indigo-200 text-sm font-medium">
                            <User className="h-5 w-5 text-indigo-400" />
                            Signed in as: <strong className="text-white ml-auto">{user?.username || 'Admin'}</strong>
                        </div>
                        <button 
                            onClick={() => { setIsOpen(false); handleLogout(); }} 
                            className="flex items-center justify-center gap-2 w-full bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-xl text-base font-bold transition-colors shadow-lg shadow-rose-500/10"
                        >
                            <LogOut className="h-5 w-5" />
                            Log Out Profile
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;