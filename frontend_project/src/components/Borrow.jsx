import React, { useState, useEffect } from 'react';
import { 
    User, 
    BookOpen, 
    Calendar, 
    Clock, 
    CheckCircle2, 
    AlertCircle, 
    Edit3, 
    Trash2, 
    X, 
    Search, 
    History,
    RefreshCw
} from 'lucide-react';
import api from '../apiAxios/apiAxios';

const Borrow = () => {
    const [borrows, setBorrows] = useState([]);
    const [books, setBooks] = useState([]);
    const [members, setMembers] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    
    // Kept the exact schema target including 'BoorrowDate' string typo
    const [form, setForm] = useState({
        MemberID: '',
        BookCode: '',
        BoorrowDate: '',
        ReturnDate: '',
        Status: 'Borrowed'
    });

    useEffect(() => {
        fetchAllData();
    }, []);

    const fetchAllData = async () => {
        try {
            const [borrowRes, bookRes, memberRes] = await Promise.all([
                api.get('/borrow'),
                api.get('/books'),
                api.get('/members')
            ]);
            setBorrows(borrowRes.data || []);
            setBooks(bookRes.data || []);
            setMembers(memberRes.data || []);
        } catch (err) {
            setError('Failed to fetch synchronization data parameters from the server.');
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        
        try {
            if (editingId) {
                await api.put(`/borrow/${editingId}`, form);
                setSuccess('Circulation log record updated successfully!');
                setEditingId(null);
            } else {
                await api.post('/borrow', form);
                setSuccess('New active circulation borrow log successfully recorded!');
            }
            
            setForm({ MemberID: '', BookCode: '', BoorrowDate: '', ReturnDate: '', Status: 'Borrowed' });
            await fetchAllData();
        } catch (err) {
            setError(err.response?.data?.error || 'An operational adjustment error occurred.');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (record) => {
        setEditingId(record.BorrowID);
        setForm({
            MemberID: record.MemberID || '',
            BookCode: record.BookCode || '',
            BoorrowDate: record.BoorrowDate ? record.BoorrowDate.split('T')[0] : '',
            ReturnDate: record.ReturnDate ? record.ReturnDate.split('T')[0] : '',
            Status: record.Status || 'Borrowed'
        });
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you absolutely sure you want to delete this borrowing log from history archives?')) {
            try {
                await api.delete(`/borrow/${id}`);
                setSuccess('Log record removed from archives successfully.');
                await fetchAllData();
            } catch (err) {
                setError('Could not delete the selected transaction record.');
            }
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({ MemberID: '', BookCode: '', BoorrowDate: '', ReturnDate: '', Status: 'Borrowed' });
    };

    // Safe lookup utilities with fallback states
    const getMemberName = (id) => {
        const match = members.find(m => String(m.MemberID) === String(id));
        return match ? `${match.FirstName} ${match.LastName}` : `Unknown ID #${id}`;
    };

    const getBookTitle = (code) => {
        const match = books.find(b => String(b.BookCode) === String(code));
        return match ? match.Title : `Unknown Asset Code #${code}`;
    };

    // Upgraded robust filter logic preventing runtime crashes on null properties
    const filteredCirculation = borrows.filter(b => {
        const normSearch = searchTerm.toLowerCase().trim();
        if (!normSearch) return true;

        const memberName = getMemberName(b.MemberID).toLowerCase();
        const bookTitle = getBookTitle(b.BookCode).toLowerCase();
        const statusText = (b.Status || '').toLowerCase();
        const borrowIdStr = String(b.BorrowID || '').toLowerCase();
        const bookCodeStr = String(b.BookCode || '').toLowerCase();
        const memberIdStr = String(b.MemberID || '').toLowerCase();

        return memberName.includes(normSearch) || 
               bookTitle.includes(normSearch) || 
               statusText.includes(normSearch) ||
               borrowIdStr.includes(normSearch) ||
               bookCodeStr.includes(normSearch) ||
               memberIdStr.includes(normSearch);
    });

    return (
        <div className="space-y-6">
            
            {/* Header Module & Optimized Search input */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                        <History className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">Circulation Desk Logs</h2>
                        <p className="text-xs text-slate-400">Track book loans, deadlines, and active returns</p>
                    </div>
                </div>
                <div className="relative w-full sm:w-80">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search patron, book title, status or ID..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-8 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700"
                    />
                    {searchTerm && (
                        <button 
                            onClick={() => setSearchTerm('')}
                            className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-600 transition-colors"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>

            {/* Notification Alerts */}
            {error && (
                <div className="flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-3 rounded-xl border border-rose-100 text-sm font-medium">
                    <AlertCircle className="h-4 w-4 flex-shrink-0" /> {error}
                </div>
            )}
            {success && (
                <div className="flex items-center gap-2 bg-emerald-50 text-emerald-600 px-4 py-3 rounded-xl border border-emerald-100 text-sm font-medium">
                    <CheckCircle2 className="h-4 w-4 flex-shrink-0" /> {success}
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Form Input Sidebar Block */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit sticky top-24">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-50">
                        {editingId ? <RefreshCw className="text-amber-500 h-5 w-5 animate-spin" /> : <Clock className="text-indigo-600 h-5 w-5" />}
                        <h2 className="text-lg font-bold text-slate-800">
                            {editingId ? 'Modify Allocation' : 'Log New Loan'}
                        </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Select Active Member</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <select 
                                    required 
                                    value={form.MemberID} 
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 appearance-none cursor-pointer" 
                                    onChange={e => setForm({...form, MemberID: e.target.value})}
                                >
                                    <option value="">-- Select Patron --</option>
                                    {members.map(m => (
                                        <option key={m.MemberID} value={m.MemberID}>
                                            #{m.MemberID} - {m.FirstName} {m.LastName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Select Resource Title</label>
                            <div className="relative">
                                <BookOpen className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <select 
                                    required 
                                    value={form.BookCode} 
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 appearance-none cursor-pointer" 
                                    onChange={e => setForm({...form, BookCode: e.target.value})}
                                >
                                    <option value="">-- Select Book --</option>
                                    {books.map(b => (
                                        <option key={b.BookCode} value={b.BookCode}>
                                            Code {b.BookCode} - {b.Title}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Loan Outbound Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <input 
                                    type="date" 
                                    required 
                                    value={form.BoorrowDate} 
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700" 
                                    onChange={e => setForm({...form, BoorrowDate: e.target.value})} 
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Expected Return Due Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <input 
                                    type="date" 
                                    required 
                                    value={form.ReturnDate} 
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700" 
                                    onChange={e => setForm({...form, ReturnDate: e.target.value})} 
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Circulation Lifecycle Status</label>
                            <select 
                                value={form.Status} 
                                className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 cursor-pointer" 
                                onChange={e => setForm({...form, Status: e.target.value})}
                            >
                                <option value="Borrowed">Borrowed (In Circulation)</option>
                                <option value="Returned">Returned (Restocked)</option>
                            </select>
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button 
                                type="submit" 
                                disabled={loading}
                                className={`flex-1 font-semibold py-2.5 rounded-xl transition-all shadow-sm text-white text-sm active:scale-95 disabled:opacity-50 ${
                                    editingId ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/10' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/10'
                                }`}
                            >
                                {loading ? 'Processing...' : editingId ? 'Save Adjustments' : 'Commit Loan Link'}
                            </button>
                            {editingId && (
                                <button type="button" onClick={resetForm} className="bg-slate-100 hover:bg-slate-200 text-slate-500 p-2.5 rounded-xl transition-colors">
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Main Tabular Records Display Grid */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/70">
                                <tr>
                                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Log Code</th>
                                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Patron Name</th>
                                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Allocated Resource</th>
                                    <th className="px-5 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Timeline Window</th>
                                    <th className="px-5 py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Status Badge</th>
                                    <th className="px-5 py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Actions Desk</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {filteredCirculation.map(b => (
                                    <tr key={b.BorrowID} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-5 py-4 whitespace-nowrap text-xs font-bold text-slate-400">
                                            #{b.BorrowID}
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap">
                                            <div className="text-sm font-semibold text-slate-800">{getMemberName(b.MemberID)}</div>
                                            <div className="text-[10px] text-slate-400 mt-0.5 font-medium">Patron key: #{b.MemberID}</div>
                                        </td>
                                        <td className="px-5 py-4">
                                            <div className="text-sm text-slate-700 font-medium line-clamp-1 max-w-[170px]" title={getBookTitle(b.BookCode)}>
                                                {getBookTitle(b.BookCode)}
                                            </div>
                                            <div className="text-[10px] text-slate-400 font-medium mt-0.5">Asset Code: {b.BookCode}</div>
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap text-xs font-medium text-slate-500">
                                            <div className="flex items-center gap-1.5 text-slate-600">
                                                <span className="text-[10px] bg-indigo-50 text-indigo-600 px-1 py-0.2 rounded font-bold">OUT</span>
                                                {b.BoorrowDate ? new Date(b.BoorrowDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                                            </div>
                                            <div className="flex items-center gap-1.5 text-slate-400 mt-1">
                                                <span className="text-[10px] bg-slate-100 text-slate-500 px-1 py-0.2 rounded font-bold">DUE</span>
                                                {b.ReturnDate ? new Date(b.ReturnDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : 'N/A'}
                                            </div>
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap text-center">
                                            <span className={`px-2.5 py-0.5 inline-flex items-center text-[11px] font-bold rounded-full border ${
                                                b.Status === 'Borrowed' 
                                                    ? 'bg-amber-50 text-amber-700 border-amber-100' 
                                                    : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                            }`}>
                                                <span className={`h-1.5 w-1.5 rounded-full mr-1.5 ${b.Status === 'Borrowed' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                                                {b.Status || 'Borrowed'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <div className="flex items-center justify-center gap-2">
                                                <button onClick={() => handleEdit(b)} className="p-1.5 bg-slate-50 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg border border-transparent hover:border-amber-100 transition-all">
                                                    <Edit3 className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => handleDelete(b.BorrowID)} className="p-1.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg border border-transparent hover:border-rose-100 transition-all">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredCirculation.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="text-center py-12 text-sm text-slate-400">
                                            No matching library circulation records found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Borrow;