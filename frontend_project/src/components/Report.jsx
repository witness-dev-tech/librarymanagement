import React, { useState, useEffect } from 'react';
import { 
    Users, 
    Clock, 
    CheckCircle2, 
    Library, 
    TrendingUp, 
    Search,
    Loader2,
    Calendar
} from 'lucide-react';
import api from '../apiAxios/apiAxios';

const Report = () => {
    const [reportData, setReportData] = useState({ summaryMetrics: {}, detailedReport: [] });
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        api.get('/report')
            .then(res => {
                setReportData(res.data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed fetching structural analytics data matrices", err);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 space-y-3">
                <Loader2 className="h-8 w-8 text-indigo-600 animate-spin" />
                <p className="text-sm font-semibold text-slate-500">Generating analytical systems view...</p>
            </div>
        );
    }

    const { summaryMetrics, detailedReport } = reportData;

    // Filter report rows based on keyword query match
    const filteredReport = detailedReport.filter(row => 
        row.MemberName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.BookTitle?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        row.Status?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            
            {/* Main Header Dashboard Module Block */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                        <TrendingUp className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">System Activity Reporting</h2>
                        <p className="text-xs text-slate-400">Real-time summaries and log performance indexes</p>
                    </div>
                </div>
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search logs by name or asset..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    />
                </div>
            </div>

            {/* Metrics Summary Overview Matrix Grid Layout */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Registered Members</p>
                        <p className="text-2xl font-black text-slate-800 mt-1">{summaryMetrics.RegisteredMembers || 0}</p>
                    </div>
                    <div className="bg-blue-50 p-3 rounded-xl text-blue-600">
                        <Users className="h-5 w-5" />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Currently Borrowed</p>
                        <p className="text-2xl font-black text-amber-600 mt-1">{summaryMetrics.BorrowedBooks || 0}</p>
                    </div>
                    <div className="bg-amber-50 p-3 rounded-xl text-amber-600">
                        <Clock className="h-5 w-5" />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Returned Books Count</p>
                        <p className="text-2xl font-black text-emerald-600 mt-1">{summaryMetrics.ReturnedBooks || 0}</p>
                    </div>
                    <div className="bg-emerald-50 p-3 rounded-xl text-emerald-600">
                        <CheckCircle2 className="h-5 w-5" />
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
                    <div>
                        <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Inventory Stock</p>
                        <p className="text-2xl font-black text-indigo-600 mt-1">{summaryMetrics.TotalAvailableInventory || 0}</p>
                    </div>
                    <div className="bg-indigo-50 p-3 rounded-xl text-indigo-600">
                        <Library className="h-5 w-5" />
                    </div>
                </div>

            </div>

            {/* Detailed Transaction Ledger Module Table */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col">
                <div className="p-4 bg-slate-50/70 border-b border-slate-100">
                    <h3 className="font-bold text-slate-700 text-sm">Detailed Book Allocation Logs</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-100">
                        <thead className="bg-slate-50/40">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Patron Name</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Allocated Title Specs</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Borrow Date</th>
                                <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Return Due Date</th>
                                <th className="px-6 py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Status Badge</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-slate-100">
                            {filteredReport.map((row, idx) => (
                                <tr key={idx} className="hover:bg-slate-50/40 transition-colors">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-slate-800">
                                        {row.MemberName}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-slate-600 font-medium max-w-xs truncate" title={row.BookTitle}>
                                        {row.BookTitle}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3 text-slate-300" />
                                            {row.BorrowDate ? new Date(row.BorrowDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3 text-slate-300" />
                                            {row.ReturnDate ? new Date(row.ReturnDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`px-2.5 py-0.5 text-xs inline-flex items-center font-bold rounded-full border ${
                                            row.Status === 'Borrowed' 
                                                ? 'bg-amber-50 text-amber-700 border-amber-100' 
                                                : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                        }`}>
                                            <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${row.Status === 'Borrowed' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                                            {row.Status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {filteredReport.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="text-center py-12 text-sm text-slate-400">
                                        No matching analytic ledger transactions found in current directory records.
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

export default Report;