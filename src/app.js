const express = require('express');
const passport = require('passport');
const { Strategy } = require('passport-ubcshib');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 3000;

// Configure Express
app.use(express.static(path.join(__dirname, '../public')));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

// Session setup
app.use(session({
    secret: 'ubc-shib-example-secret',
    resave: false,
    saveUninitialized: true
}));

// Passport setup
app.use(passport.initialize());
app.use(passport.session());

// Passport-UBCShib Strategy Configuration
const ubcStrategy = new Strategy({
    // Service Provider Identity
    issuer: 'http://localhost:3000',

    // Callback URL
    callbackUrl: 'http://localhost:3000/auth/ubcshib/callback',

    // Environment (LOCAL points to docker-simple-saml)
    entryPoint: 'http://localhost:8080/simplesaml/saml2/idp/SSOService.php',
    logoutUrl: 'http://localhost:8080/simplesaml/saml2/idp/SingleLogoutService.php',
    metadataUrl: 'http://localhost:8080/simplesaml/saml2/idp/metadata.php',

    // Certificate from docker-simple-saml
    cert: fs.readFileSync(path.join(__dirname, '../../docker-simple-saml/cert/server.crt'), 'utf-8'),

    // Attributes to request
    attributeConfig: [
        'ubcEduCwlPuid',
        'mail',
        'eduPersonAffiliation',
        'givenName',
        'sn',
        'studentNumber',
        'employeeNumber'
    ],
}, (profile, done) => {
    // Verify callback
    console.log('SAML Profile:', JSON.stringify(profile, null, 2));
    return done(null, profile);
});

passport.use(ubcStrategy);

passport.serializeUser((user, done) => {
    done(null, user);
});

passport.deserializeUser((user, done) => {
    done(null, user);
});

// Routes

// Landing Page - Served statically by express.static, but we can be explicit
app.get('/', (req, res) => {
    if (req.isAuthenticated()) {
        return res.redirect('/dashboard');
    }
    res.sendFile(path.join(__dirname, '../public/index.html'));
});

// Login Route
app.get('/auth/ubcshib', passport.authenticate('ubcshib'));

// Callback Route
app.post('/auth/ubcshib/callback',
    passport.authenticate('ubcshib', { failureRedirect: '/login-failed' }),
    (req, res) => {
        res.redirect('/dashboard');
    }
);

// Dashboard (Protected)
app.get('/dashboard', (req, res) => {
    if (!req.isAuthenticated()) {
        return res.redirect('/');
    }
    res.sendFile(path.join(__dirname, '../public/dashboard.html'));
});

// API Endpoint for User Data
app.get('/api/user', (req, res) => {
    if (!req.isAuthenticated()) {
        return res.status(401).json({ error: 'Not authenticated' });
    }

    // Determine role for display logic
    const attributes = req.user.attributes || {};
    const affiliations = attributes.eduPersonAffiliation || [];

    let role = 'Guest';
    if (affiliations.includes('faculty')) role = 'Faculty';
    else if (affiliations.includes('student')) role = 'Student';
    else if (affiliations.includes('staff')) role = 'Staff';

    res.json({
        user: req.user,
        role: role,
        attributes: attributes
    });
});

// Logout
app.get('/logout', (req, res) => {
    if (!req.user) {
        return res.redirect('/');
    }

    // Use the strategy to generate the SAML LogoutRequest
    ubcStrategy.logout(req, (err, requestUrl) => {
        if (err) {
            console.error('SAML logout error:', err);
            return res.redirect('/');
        }

        // Clear local session
        // Clear local session
        req.logout((err) => {
            if (err) console.error('Local logout error:', err);
            // Redirect to IdP with the signed LogoutRequest
            res.redirect(requestUrl);
        });
    });
});

// Logout Callback - IdP redirects here after logout
app.get('/auth/logout',
    passport.authenticate('ubcshib', { failureRedirect: '/' }),
    (req, res) => {
        res.redirect('/');
    }
);

app.get('/login-failed', (req, res) => {
    // We can create a static login_failed.html or just send text for now
    res.send('<h1>Login Failed</h1><p><a href="/">Return Home</a></p>');
});

// Start server
app.listen(port, () => {
    console.log(`Example app listening at http://localhost:${port}`);
});
