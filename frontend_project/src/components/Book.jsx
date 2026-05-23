import React, { useState, useEffect } from 'react';
import { 
    BookOpen, 
    User, 
    Tag, 
    Layers, 
    CalendarDays, 
    PlusCircle, 
    Edit3, 
    Trash2, 
    X, 
    Search,
    BookMarked
} from 'lucide-react';
import api from '../apiAxios/apiAxios';

const Book = () => {
    const [books, setBooks] = useState([]);
    const [form, setForm] = useState({ Title: '', Author: '', Category: '', Quantity: '', PublishedYear: '' });
    const [editingCode, setEditingCode] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => { fetchBooks(); }, []);

    const fetchBooks = async () => {
        try {
            const res = await api.get('/books');
            setBooks(res.data);
        } catch (err) {
            console.error("Failed fetching collection inventory", err);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingCode) {
                await api.put(`/books/${editingCode}`, form);
                setEditingCode(null);
            } else {
                await api.post('/books', form);
            }
            resetForm();
            fetchBooks();
        } catch (err) {
            console.error("Book tracking sync issue", err);
        }
    };

    const handleEditClick = (b) => {
        setEditingCode(b.BookCode);
        setForm({
            Title: b.Title,
            Author: b.Author,
            Category: b.Category,
            Quantity: b.Quantity,
            PublishedYear: b.PublishedYear
        });
    };

    const handleDelete = async (code) => {
        if (window.confirm("Are you sure you want to completely remove this book from the catalog registry?")) {
            try {
                await api.delete(`/books/${code}`);
                fetchBooks();
            } catch (err) {
                console.error("Could not remove catalog inventory node", err);
            }
        }
    };

    const resetForm = () => {
        setEditingCode(null);
        setForm({ Title: '', Author: '', Category: '', Quantity: '', PublishedYear: '' });
    };

    // Filter books dynamically based on global search term query
    const filteredBooks = books.filter(b => 
        b.Title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.Author?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.Category?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            
            {/* Context/Filter Header Section */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                        <BookMarked className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">Catalog Inventory</h2>
                        <p className="text-xs text-slate-400">Manage asset profiles and physical stock volumes</p>
                    </div>
                </div>
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search title, author, category..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Form Input Panel Element */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit sticky top-24">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-50">
                        {editingCode ? <Edit3 className="text-amber-500 h-5 w-5" /> : <PlusCircle className="text-indigo-600 h-5 w-5" />}
                        <h2 className="text-lg font-bold text-slate-800">
                            {editingCode ? 'Modify Asset Profile' : 'Catalog New Book'}
                        </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Book Title</label>
                            <div className="relative">
                                <BookOpen className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <input type="text" placeholder="e.g., Higher Institute Studies" required value={form.Title} className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700" onChange={e => setForm({...form, Title: e.target.value})} />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Author Name</label>
                            <div className="relative">
                                <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <input type="text" placeholder="e.g., Professor Habimana" required value={form.Author} className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700" onChange={e => setForm({...form, Author: e.target.value})} />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Genre / Category</label>
                            <div className="relative">
                                <Tag className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <input type="text" placeholder="e.g., Academic, Fiction" required value={form.Category} className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700" onChange={e => setForm({...form, Category: e.target.value})} />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Stock Vol.</label>
                                <div className="relative">
                                    <Layers className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                    <input type="number" min="0" placeholder="0" required value={form.Quantity} className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700" onChange={e => setForm({...form, Quantity: e.target.value})} />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Release Year</label>
                                <div className="relative">
                                    <CalendarDays className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                    <input type="number" max={new Date().getFullYear()} placeholder="YYYY" required value={form.PublishedYear} className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700" onChange={e => setForm({...form, PublishedYear: e.target.value})} />
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button type="submit" className={`flex-1 font-semibold py-2.5 rounded-xl transition-all shadow-sm text-white text-sm active:scale-95 ${editingCode ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/10' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/10'}`}>
                                {editingCode ? 'Save Adjustments' : 'Catalog New Unit'}
                            </button>
                            {editingCode && (
                                <button type="button" onClick={resetForm} className="bg-slate-100 hover:bg-slate-200 text-slate-500 p-2.5 rounded-xl transition-colors">
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Grid Core Display Table Module Container */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/70">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Book Profile Specs</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Category Tag</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Shelf Allocation</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Actions Desk</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {filteredBooks.map(b => (
                                    <tr key={b.BookCode} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-start gap-3">
                                                <div className="h-9 w-9 bg-slate-50 rounded-xl flex-shrink-0 flex items-center justify-center text-slate-500 border border-slate-100">
                                                    <BookOpen className="h-4 w-4" />
                                                </div>
                                                <div className="max-w-[200px] sm:max-w-xs">
                                                    <div className="text-sm font-semibold text-slate-800 truncate" title={b.Title}>
                                                        {b.Title}
                                                    </div>
                                                    <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                                                        <span>by {b.Author || 'Unknown'}</span>
                                                        {b.PublishedYear && <span className="text-[10px] bg-slate-100 px-1.5 py-0.2 rounded text-slate-500">({b.PublishedYear})</span>}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-2.5 py-1 text-xs font-medium bg-slate-50 text-slate-600 rounded-lg border border-slate-100">
                                                {b.Category || 'General'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className={`px-2.5 py-0.5 text-xs inline-flex items-center font-bold rounded-full border ${
                                                parseInt(b.Quantity, 10) === 0 
                                                    ? 'bg-rose-50 text-rose-700 border-rose-100' 
                                                    : parseInt(b.Quantity, 10) <= 3
                                                    ? 'bg-amber-50 text-amber-700 border-amber-100'
                                                    : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                            }`}>
                                                {b.Quantity} Units
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <div className="flex items-center justify-center gap-2">
                                                <button onClick={() => handleEditClick(b)} className="p-1.5 bg-slate-50 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg border border-transparent hover:border-amber-100 transition-all">
                                                    <Edit3 className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => handleDelete(b.BookCode)} className="p-1.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg border border-transparent hover:border-rose-100 transition-all">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredBooks.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="text-center py-12 text-sm text-slate-400">
                                            No matched books available inside current directory databases.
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

export default Book;