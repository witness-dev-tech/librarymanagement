import React, { useState, useEffect } from 'react';
import { 
    User, 
    Phone, 
    MapPin, 
    Calendar, 
    UserPlus, 
    UserCheck, 
    Trash2, 
    Edit3, 
    X,
    Users,
    Search
} from 'lucide-react';
import api from '../apiAxios/apiAxios';

const Member = () => {
    const [members, setMembers] = useState([]);
    const [form, setForm] = useState({ 
        FirstName: '', 
        LastName: '', 
        Gender: 'Male', 
        Telephone: '', 
        Address: '', 
        RegistrationDate: '' 
    });
    const [editingId, setEditingId] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => { 
        fetchMembers(); 
    }, []);

    const fetchMembers = async () => {
        try {
            const res = await api.get('/members');
            setMembers(res.data);
        } catch (err) {
            console.error("Failed fetching members", err);
        }
    };

    // Unified input change handler for clean form tracking
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/members/${editingId}`, form);
                setEditingId(null);
            } else {
                await api.post('/members', form);
            }
            resetForm();
            fetchMembers();
        } catch (err) {
            console.error("Form transmission failure", err);
        }
    };

    const handleEdit = (m) => {
        setEditingId(m.MemberID);
        setForm({ 
            FirstName: m.FirstName || '',
            LastName: m.LastName || '',
            Gender: m.Gender || 'Male',
            Telephone: m.Telephone !== null && m.Telephone !== undefined ? String(m.Telephone) : '',
            Address: m.Address || '',
            RegistrationDate: m.RegistrationDate?.split('T')[0] || '' 
        });
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to permanently delete this member profile?")) {
            try {
                await api.delete(`/members/${id}`);
                fetchMembers();
            } catch (err) {
                console.error("Could not complete removal process", err);
            }
        }
    };

    const resetForm = () => {
        setEditingId(null);
        setForm({ FirstName: '', LastName: '', Gender: 'Male', Telephone: '', Address: '', RegistrationDate: '' });
    };

    // Filters members safely, parsing Telephone values as strings
    const filteredMembers = members.filter(m => {
        const fullName = `${m.FirstName || ''} ${m.LastName || ''}`.toLowerCase();
        const phone = m.Telephone !== null && m.Telephone !== undefined ? String(m.Telephone) : '';
        return fullName.includes(searchTerm.toLowerCase()) || phone.includes(searchTerm);
    });

    return (
        <div className="space-y-6">
            
            {/* Context/Filter Search Bar Module */}
            <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                    <div className="bg-indigo-50 p-2 rounded-xl text-indigo-600">
                        <Users className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-bold text-slate-800">Library Directory</h2>
                        <p className="text-xs text-slate-400">Manage registered patron profiles</p>
                    </div>
                </div>
                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input 
                        type="text" 
                        placeholder="Search name or phone..." 
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-9 pr-4 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Form Panel Grid Layout Column */}
                <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 h-fit sticky top-24">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-50">
                        {editingId ? <UserCheck className="text-amber-500 h-5 w-5" /> : <UserPlus className="text-indigo-600 h-5 w-5" />}
                        <h2 className="text-lg font-bold text-slate-800">
                            {editingId ? 'Modify Member Profile' : 'Register New Patron'}
                        </h2>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">First Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                    <input 
                                        type="text" 
                                        name="FirstName"
                                        placeholder="John" 
                                        required 
                                        value={form.FirstName} 
                                        className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700" 
                                        onChange={handleChange} 
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Last Name</label>
                                <input 
                                    type="text" 
                                    name="LastName"
                                    placeholder="Doe" 
                                    required 
                                    value={form.LastName} 
                                    className="w-full px-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700" 
                                    onChange={handleChange} 
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Gender Group</label>
                            <div className="relative">
                                <Users className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <select 
                                    name="Gender"
                                    value={form.Gender} 
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 transition-all outline-none text-slate-700" 
                                    onChange={handleChange}
                                >
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Telephone Contact</label>
                            <div className="relative">
                                <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <input 
                                    type="text" 
                                    name="Telephone"
                                    placeholder="0788000000" 
                                    required 
                                    value={form.Telephone} 
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700" 
                                    onChange={handleChange} 
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Address Location</label>
                            <div className="relative">
                                <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                                <textarea 
                                    name="Address"
                                    placeholder="Sector, Cell, Village..." 
                                    value={form.Address} 
                                    rows="2" 
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700 resize-none" 
                                    onChange={handleChange}
                                ></textarea>
                            </div>
                        </div>

                        <div>
                            <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">Registration Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                <input 
                                    type="date" 
                                    name="RegistrationDate"
                                    required 
                                    value={form.RegistrationDate} 
                                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl bg-slate-50/50 text-sm focus:ring-2 focus:ring-indigo-500 outline-none text-slate-700" 
                                    onChange={handleChange} 
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button type="submit" className={`flex-1 font-semibold py-2.5 rounded-xl transition-all shadow-sm text-white text-sm active:scale-95 ${editingId ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/10' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-600/10'}`}>
                                {editingId ? 'Apply Changes' : 'Save Registration'}
                            </button>
                            {editingId && (
                                <button type="button" onClick={resetForm} className="bg-slate-100 hover:bg-slate-200 text-slate-500 p-2.5 rounded-xl transition-colors">
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                {/* Right Side Details Table Component Block */}
                <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden flex flex-col">
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-100">
                            <thead className="bg-slate-50/70">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Patron Information</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Contact & Address</th>
                                    <th className="px-6 py-3 text-left text-xs font-bold text-slate-400 uppercase tracking-wider">Joined Date</th>
                                    <th className="px-6 py-3 text-center text-xs font-bold text-slate-400 uppercase tracking-wider">Actions Desk</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-100">
                                {filteredMembers.map(m => (
                                    <tr key={m.MemberID} className="hover:bg-slate-50/40 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="h-9 w-9 bg-slate-100 rounded-full flex items-center justify-center font-bold text-sm text-slate-600">
                                                    {(m.FirstName?.charAt(0) || '')}{(m.LastName?.charAt(0) || '')}
                                                </div>
                                                <div>
                                                    <div className="text-sm font-semibold text-slate-800">{m.FirstName} {m.LastName}</div>
                                                    <span className={`px-2 py-0.5 mt-1 inline-flex text-[10px] font-bold rounded-full border ${
                                                        m.Gender === 'Male' ? 'bg-blue-50 text-blue-600 border-blue-100' :
                                                        m.Gender === 'Female' ? 'bg-pink-50 text-pink-600 border-pink-100' : 'bg-purple-50 text-purple-600 border-purple-100'
                                                    }`}>
                                                        {m.Gender}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="text-sm text-slate-700 flex items-center gap-1">
                                                <Phone className="h-3 w-3 text-slate-400" /> {m.Telephone}
                                            </div>
                                            <div className="text-xs text-slate-400 mt-0.5 truncate max-w-[180px] flex items-center gap-1">
                                                <MapPin className="h-3 w-3 text-slate-300 flex-shrink-0" /> {m.Address || 'No address logged'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500 font-medium">
                                            {m.RegistrationDate ? new Date(m.RegistrationDate).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                            <div className="flex items-center justify-center gap-2">
                                                <button onClick={() => handleEdit(m)} className="p-1.5 bg-slate-50 hover:bg-amber-50 text-slate-400 hover:text-amber-600 rounded-lg border border-transparent hover:border-amber-100 transition-all">
                                                    <Edit3 className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => handleDelete(m.MemberID)} className="p-1.5 bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg border border-transparent hover:border-rose-100 transition-all">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {filteredMembers.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="text-center py-10 text-sm text-slate-400">
                                            No matched records found in the directory database.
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

export default Member;