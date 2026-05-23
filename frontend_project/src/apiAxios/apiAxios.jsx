import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:3000/api', // Matches backend port
    withCredentials: true, // Crucial for express-session cookies to work cross-origin
    headers: {
        'Content-Type': 'application/json',
    }
});

export default api;