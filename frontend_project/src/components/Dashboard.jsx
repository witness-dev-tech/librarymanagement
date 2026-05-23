import React, { useState, useEffect } from 'react';
import { 
    ArrowLeftRight, 
    BookOpen, 
    Users, 
    CheckCircle2, 
    MapPin, 
    TrendingUp, 
    BookmarkCheck,
    Hash
} from 'lucide-react';
import api from '../apiAxios/apiAxios';

const Dashboard = () => {
    const [borrows, setBorrows] = useState([]);
    const [books, setBooks] = useState([]);
    const [members, setMembers] = useState([]);
    const [metrics, setMetrics] = useState({
        registered: 0,
        borrowed: 0,
        returned: 0,
        available: 0
    });
    const [notification, setNotification] = useState({ type: '', text: '' });

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [borRes, bookRes, memRes] = await Promise.all([
                api.get('/borrow'), 
                api.get('/books'), 
                api.get('/members')
            ]);
            
            setBorrows(borRes.data);
            setBooks(bookRes.data);
            setMembers(memRes.data);

            // Calculate dynamic metrics from datasets
            const borrowedCount = borRes.data.filter(b => b.Status === 'Borrowed').length;
            const returnedCount = borRes.data.filter(b => b.Status === 'Returned').length;
            const totalInitialStock = bookRes.data.reduce((sum, b) => sum + parseInt(b.Quantity || 0, 10), 0);
            
            // Available shelf stock configuration
            const availableCount = Math.max(0, totalInitialStock - borrowedCount);

            setMetrics({
                registered: memRes.data.length,
                borrowed: borrowedCount,
                returned: returnedCount,
                available: availableCount
            });
        } catch (err) {
            showNotice('error', 'Failed to synchronize with server registry.');
        }
    };

    const showNotice = (type, text) => {
        setNotification({ type, text });
        setTimeout(() => setNotification({ type: '', text: '' }), 4000);
    };

    const toggleStatus = async (id, currentStatus) => {
        const nextStatus = currentStatus === 'Borrowed' ? 'Returned' : 'Borrowed';
        const targetRecord = borrows.find(b => b.BorrowID === id);
        try {
            await api.put(`/borrow/${id}`, { ...targetRecord, Status: nextStatus });
            showNotice('success', `Status successfully set to ${nextStatus}.`);
            fetchDashboardData();
        } catch (err) { 
            showNotice('error', 'Could not modify circulation lifecycle.'); 
        }
    };

    return (
        <div className="space-y-8 animate-fadeIn">
            
            {/* Regional Institutional Branding Header */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-2xl shadow-xl border border-indigo-500/20 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl transform translate-x-10 -translate-y-10"></div>
                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                        <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold tracking-widest uppercase bg-indigo-500/10 px-3 py-1 rounded-full w-fit border border-indigo-400/20 mb-3">
                            <MapPin className="h-3 w-3" /> Huye District, Southern Province
                        </div>
                        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
                            Library Management System
                        </h1>
                        <p className="text-slate-400 text-sm mt-1">
                            Central Administrative Desk • Dynamic Circulation Overview
                        </p>
                    </div>
                </div>
            </div>

            {/* Notification Popups */}
            {notification.text && (
                <div className={`p-4 rounded-xl shadow-lg border text-sm font-medium transition-all ${
                    notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}>
                    {notification.text}
                </div>
            )}

            {/* Metric Summary Grid Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {/* Registered Members */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Users className="h-24 w-24 text-indigo-600" />
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Registered Members</p>
                        <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600"><Users className="h-5 w-5" /></div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-black text-gray-800">{metrics.registered}</span>
                        <span className="text-xs text-indigo-600 font-semibold bg-indigo-50 px-2 py-0.5 rounded-full">Patrons</span>
                    </div>
                </div>

                {/* Borrowed Books */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <ArrowLeftRight className="h-24 w-24 text-amber-600" />
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Borrowed Books</p>
                        <div className="bg-amber-50 p-2 rounded-xl text-amber-600"><ArrowLeftRight className="h-5 w-5" /></div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-black text-gray-800">{metrics.borrowed}</span>
                        <span className="text-xs text-amber-700 font-semibold bg-amber-50 px-2 py-0.5 rounded-full">Active Loans</span>
                    </div>
                </div>

                {/* Returned Books */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <CheckCircle2 className="h-24 w-24 text-emerald-600" />
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Returned Books</p>
                        <div className="bg-emerald-50 p-2 rounded-xl text-emerald-600"><CheckCircle2 className="h-5 w-5" /></div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-black text-gray-800">{metrics.returned}</span>
                        <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full">Archived Logs</span>
                    </div>
                </div>

                {/* Available Books */}
                <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all group relative overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                        <BookOpen className="h-24 w-24 text-sky-600" />
                    </div>
                    <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">Available Books</p>
                        <div className="bg-sky-50 p-2 rounded-xl text-sky-600"><BookOpen className="h-5 w-5" /></div>
                    </div>
                    <div className="mt-4 flex items-baseline gap-2">
                        <span className="text-3xl font-black text-gray-800">{metrics.available}</span>
                        <span className="text-xs text-sky-700 font-semibold bg-sky-50 px-2 py-0.5 rounded-full">On Shelves</span>
                    </div>
                </div>
            </div>

            {/* Full-Width Live Activity Stream Table */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col">
                <div className="p-5 border-b bg-gray-50/50 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <TrendingUp className="text-indigo-600 h-5 w-5" />
                        <h3 className="font-bold text-gray-800">Recent Registry Transactions</h3>
                    </div>
                    <span className="text-xs text-gray-400 font-medium">{borrows.length} logs total</span>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-100">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-5 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Log ID</th>
                                <th className="px-5 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Entities Link</th>
                                <th className="px-5 py-3 text-left text-xs font-bold text-gray-400 uppercase tracking-wider">Status Badge</th>
                                <th className="px-5 py-3 text-center text-xs font-bold text-gray-400 uppercase tracking-wider">Action Desk</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-100">
                            {borrows.slice(0, 10).map(b => ( // Increased slice limit slightly to take advantage of widescreen space
                                <tr key={b.BorrowID} className="hover:bg-slate-50/80 transition-colors">
                                    <td className="px-5 py-3.5 whitespace-nowrap text-sm font-semibold text-slate-700 flex items-center gap-1.5">
                                        <Hash className="h-3.5 w-3.5 text-slate-400" /> {b.BorrowID}
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-500 space-y-0.5">
                                        <div className="font-medium text-slate-800">Member Reference Key: <strong className="text-indigo-600">#{b.MemberID}</strong></div>
                                        <div>Book Unique Code: <strong className="text-slate-700">#{b.BookCode}</strong></div>
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap">
                                        <span className={`px-2.5 py-1 text-xs inline-flex font-bold rounded-full border ${
                                            b.Status === 'Borrowed' 
                                                ? 'bg-amber-50 text-amber-700 border-amber-200' 
                                                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        }`}>
                                            {b.Status}
                                        </span>
                                    </td>
                                    <td className="px-5 py-3.5 whitespace-nowrap text-center text-sm">
                                        <button 
                                            onClick={() => toggleStatus(b.BorrowID, b.Status)} 
                                            className="inline-flex items-center gap-1 bg-slate-100 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 px-3 py-1.5 rounded-lg text-xs font-bold transition-all border border-transparent hover:border-indigo-200"
                                        >
                                            <BookmarkCheck className="h-3.5 w-3.5" /> Toggle Record
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {borrows.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="text-center py-12 text-sm text-slate-400">
                                        No processing records available in Huye Database archives.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
};

export default Dashboard;