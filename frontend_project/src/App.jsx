import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import Createaccount from './components/Createaccount';
import Dashboard from './components/Dashboard';
import Member from './components/Member';
import Book from './components/Book';
import Report from './components/Report';
import Borrow from './components/Borrow';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import NotFound from './components/NotFound'; // Newly integrated fallback component

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-slate-50/50 flex flex-col font-sans antialiased">
        <Routes>
          {/* Default Base Route Catch */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Public Authentication Channels */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Createaccount />} />

          {/* Protected Administration App Frame Layout */}
          <Route element={<ProtectedRoute />}>
            <Route
              path="/*"
              element={
                <>
                  <Navbar />
                  <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
                    <Routes>
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/members" element={<Member />} />
                      <Route path="/books" element={<Book />} />
                      <Route path="/reports" element={<Report />} />
                      <Route path="/borrow" element={<Borrow />} />
                      
                      {/* Handle mismatched endpoints cleanly inside the portal */}
                      <Route path="*" element={<NotFound />} />
                    </Routes>
                  </main>
                </>
              }
            />
          </Route>

          {/* Global Fallback Handler for completely unmapped public addresses */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;