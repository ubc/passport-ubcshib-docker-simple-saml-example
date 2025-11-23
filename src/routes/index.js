const express = require('express');
const router = express.Router();

// Auth Guard Middleware
function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();
    }
    // Redirect to IdP login if not authenticated
    res.redirect('/login');
}

// Home Page
router.get('/', (req, res) => {
    if (req.isAuthenticated()) {
        return res.redirect('/dashboard');
    }
    res.sendFile('index.html', { root: './public' });
});

// Dashboard
router.get('/dashboard', ensureAuthenticated, (req, res) => {
    res.sendFile('dashboard.html', { root: './public' });
});

// API to get user data
router.get('/api/user', ensureAuthenticated, async (req, res) => {
    const user = req.user;

    // Check if it's the first login
    const isFirstLogin = user.firstLogin;

    if (isFirstLogin) {
        // Update firstLogin to false so they don't see it again
        user.firstLogin = false;
        await user.save();
    }

    // Determine role based on affiliation
    let role = 'User';
    const affiliations = user.roles || [];
    if (affiliations.includes('faculty')) role = 'Faculty';
    else if (affiliations.includes('student')) role = 'Student';
    else if (affiliations.includes('staff')) role = 'Staff';

    res.json({
        user: {
            displayName: user.displayName,
            email: user.email,
            ubcEduCwlPuid: user.ubcEduCwlPuid
        },
        role: role,
        attributes: user.attributes,
        isFirstLogin: isFirstLogin
    });
});

module.exports = router;
