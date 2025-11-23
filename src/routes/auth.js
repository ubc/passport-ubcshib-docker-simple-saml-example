const express = require('express');
const router = express.Router();
const passport = require('passport');

module.exports = function (ubcStrategy) {
    // Login Route
    router.get('/login', passport.authenticate('ubcshib'));

    // Login Callback
    router.post('/auth/ubcshib/callback',
        passport.authenticate('ubcshib', { failureRedirect: '/' }),
        (req, res) => {
            res.redirect('/dashboard');
        }
    );

    // Logout
    router.get('/logout', (req, res) => {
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
            req.logout((err) => {
                if (err) console.error('Local logout error:', err);
                // Redirect to IdP with the signed LogoutRequest
                res.redirect(requestUrl);
            });
        });
    });

    // Logout Callback - IdP redirects here after logout
    router.get('/auth/logout',
        passport.authenticate('ubcshib', { failureRedirect: '/' }),
        (req, res) => {
            res.redirect('/');
        }
    );

    return router;
};
