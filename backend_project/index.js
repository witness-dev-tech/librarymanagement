const express = require('express');
const mysql = require('mysql2');
const session = require('express-session');
const bcrypt = require('bcrypt');
const cors = require('cors');

const app = express();
const PORT = 3000;

// --- Middleware ---
app.use(cors({
    origin: 'http://localhost:5173', // Adjust to match your frontend URL if separate
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session Configuration
app.use(session({
    secret: 'lms_secret_key_change_this_in_production',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 * 24 } // 1 day
}));

// --- Database Connection ---
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',      // Replace with your MariaDB username
    password: '',      // Replace with your MariaDB password
    database: 'lms'
});

db.connect(err => {
    if (err) {
        console.error('Database connection failed: ' + err.stack);
        return;
    }
    console.log('Connected to MariaDB lms database.');
});

// Auth Middleware to protect routes if needed
const redirectLogin = (req, res, next) => {
    if (!req.session.userId) {
        return res.status(401).json({ message: "Unauthorized. Please log in." });
    }
    next();
};

// ==========================================
// 1. AUTHENTICATION ENDPOINTS (User Table)
// ==========================================

// Create Account (Register)
app.post('/api/register', async (req, res) => {
    const { UserName, Password } = req.body;
    if (!UserName || !Password) return res.status(400).json({ message: "Fields cannot be empty" });

    try {
        const hashedPassword = await bcrypt.hash(Password, 10);
        const query = 'INSERT INTO user (UserName, Password) VALUES (?, ?)';
        db.query(query, [UserName, hashedPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ message: "Username already exists" });
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ message: "Account created successfully" });
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Login
app.post('/api/login', (req, res) => {
    const { UserName, Password } = req.body;
    if (!UserName || !Password) return res.status(400).json({ message: "Fields cannot be empty" });

    const query = 'SELECT * FROM user WHERE UserName = ?';
    db.query(query, [UserName], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(401).json({ message: "Invalid username or password" });

        const user = results[0];
        const match = await bcrypt.compare(Password, user.Password);
        if (!match) return res.status(401).json({ message: "Invalid username or password" });

        req.session.userId = user.UserID;
        req.session.username = user.UserName;
        res.json({ message: "Login successful", user: { id: user.UserID, username: user.UserName } });
    });
});

// Logout
app.post('/api/logout', (req, res) => {
    req.session.destroy(err => {
        if (err) return res.status(500).json({ message: "Could not log out" });
        res.clearCookie('connect.sid');
        res.json({ message: "Logout successful" });
    });
});

// ==========================================
// 2. MEMBER CRUD OPERATIONS
// ==========================================
app.post('/api/members', (req, res) => {
    const { FirstName, LastName, Gender, Telephone, Address, RegistrationDate } = req.body;
    const query = 'INSERT INTO Member (FirstName, LastName, Gender, Telephone, Address, RegistrationDate) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(query, [FirstName, LastName, Gender, Telephone, Address, RegistrationDate], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: "Member added successfully", id: result.insertId });
    });
});

app.get('/api/members', (req, res) => {
    db.query('SELECT * FROM Member', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.put('/api/members/:id', (req, res) => {
    const { FirstName, LastName, Gender, Telephone, Address, RegistrationDate } = req.body;
    const query = 'UPDATE Member SET FirstName=?, LastName=?, Gender=?, Telephone=?, Address=?, RegistrationDate=? WHERE MemberID=?';
    db.query(query, [FirstName, LastName, Gender, Telephone, Address, RegistrationDate, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Member updated successfully" });
    });
});

app.delete('/api/members/:id', (req, res) => {
    db.query('DELETE FROM Member WHERE MemberID = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Member deleted successfully" });
    });
});

// ==========================================
// 3. BOOK CRUD OPERATIONS
// ==========================================
app.post('/api/books', (req, res) => {
    const { Title, Author, Category, Quantity, PublishedYear } = req.body;
    const query = 'INSERT INTO Book (Title, Author, Category, Quantity, PublishedYear) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [Title, Author, Category, Quantity, PublishedYear], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: "Book added successfully", code: result.insertId });
    });
});

app.get('/api/books', (req, res) => {
    db.query('SELECT * FROM Book', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.put('/api/books/:code', (req, res) => {
    const { Title, Author, Category, Quantity, PublishedYear } = req.body;
    const query = 'UPDATE Book SET Title=?, Author=?, Category=?, Quantity=?, PublishedYear=? WHERE BookCode=?';
    db.query(query, [Title, Author, Category, Quantity, PublishedYear, req.params.code], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Book updated successfully" });
    });
});

app.delete('/api/books/:code', (req, res) => {
    db.query('DELETE FROM Book WHERE BookCode = ?', [req.params.code], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Book deleted successfully" });
    });
});

// ==========================================
// 4. BORROW CRUD OPERATIONS
// ==========================================
app.post('/api/borrow', (req, res) => {
    const { MemberID, BookCode, BoorrowDate, ReturnDate, Status } = req.body;
    const query = 'INSERT INTO Borrow (MemberID, BookCode, BoorrowDate, ReturnDate, Status) VALUES (?, ?, ?, ?, ?)';
    db.query(query, [MemberID, BookCode, BoorrowDate, ReturnDate, Status], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ message: "Borrow record created", id: result.insertId });
    });
});

app.get('/api/borrow', (req, res) => {
    db.query('SELECT * FROM Borrow', (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

app.put('/api/borrow/:id', (req, res) => {
    const { MemberID, BookCode, BoorrowDate, ReturnDate, Status } = req.body;
    const query = 'UPDATE Borrow SET MemberID=?, BookCode=?, BoorrowDate=?, ReturnDate=?, Status=? WHERE BorrowID=?';
    db.query(query, [MemberID, BookCode, BoorrowDate, ReturnDate, Status, req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Borrow record updated successfully" });
    });
});

app.delete('/api/borrow/:id', (req, res) => {
    db.query('DELETE FROM Borrow WHERE BorrowID = ?', [req.params.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: "Borrow record deleted successfully" });
    });
});

// ==========================================
// 5. REPORT ENDPOINT (Joins & Metrics)
// ==========================================
app.get('/api/report', (req, res) => {
    // Query 1: Join attributes requested (Member name, book title, dates, status)
    const transactionJoinQuery = `
        SELECT 
            CONCAT(m.FirstName, ' ', m.LastName) AS MemberName,
            b.Title AS BookTitle,
            br.BoorrowDate AS BorrowDate,
            br.ReturnDate,
            br.Status
        FROM Borrow br
        JOIN Member m ON br.MemberID = m.MemberID
        JOIN Book b ON br.BookCode = b.BookCode
    `;

    // Query 2: Aggregate metrics (Total registered, total borrowed, returned, and total initial book stock inventory)
    const metricsQuery = `
        SELECT 
            (SELECT COUNT(*) FROM Member) AS RegisteredMembers,
            (SELECT COUNT(*) FROM Borrow WHERE Status = 'Borrowed') AS BorrowedBooks,
            (SELECT COUNT(*) FROM Borrow WHERE Status = 'Returned') AS ReturnedBooks,
            (SELECT SUM(CAST(Quantity AS UNSIGNED)) FROM Book) AS TotalAvailableInventory
        `;
        // Note: The Available Books calculation uses SUM of Quantity. If you want true 
        // shelf stock, you would usually subtract active 'Borrowed' items from this sum.

    db.query(transactionJoinQuery, (err, transactionRecords) => {
        if (err) return res.status(500).json({ error: err.message });

        db.query(metricsQuery, (err, metricsResult) => {
            if (err) return res.status(500).json({ error: err.message });

            res.json({
                summaryMetrics: metricsResult[0],
                detailedReport: transactionRecords
            });
        });
    });
});

app.listen(PORT, () => {
    console.log(`LMS Server running on port ${PORT}`);
});