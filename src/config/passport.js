const passport = require('passport');
const { Strategy } = require('passport-ubcshib');
const fs = require('fs');
const path = require('path');
const User = require('../models/User');

module.exports = function (passport) {
    // Passport Session Serialization
    passport.serializeUser((user, done) => {
        done(null, user.id);
    });

    passport.deserializeUser(async (id, done) => {
        try {
            const user = await User.findById(id);
            done(null, user);
        } catch (err) {
            done(err);
        }
    });

    // Passport-UBCShib Strategy Configuration
    const ubcStrategy = new Strategy({
        // Service Provider Identity
        issuer: process.env.SAML_ISSUER,

        // Callback URL
        callbackUrl: process.env.SAML_CALLBACK_URL,

        // Environment (LOCAL points to docker-simple-saml)
        entryPoint: process.env.SAML_ENTRY_POINT,
        logoutUrl: process.env.SAML_LOGOUT_URL,
        metadataUrl: process.env.SAML_METADATA_URL,

        // Certificate from docker-simple-saml
        cert: fs.readFileSync(path.join(__dirname, process.env.SAML_CERT_PATH), 'utf-8'),
    }, async (profile, done) => {
        try {
            const attributes = profile.attributes || {};
            const ubcEduCwlPuid = attributes.ubcEduCwlPuid;

            if (!ubcEduCwlPuid) {
                return done(new Error('Missing ubcEduCwlPuid attribute'));
            }

            // Find or Create User
            let user = await User.findOne({ ubcEduCwlPuid });
            let isNewUser = false;

            if (!user) {
                // Create new user
                isNewUser = true;
                user = new User({
                    ubcEduCwlPuid,
                    ubcEduCwlPuid,
                    displayName: attributes.displayName || `${attributes.givenName} ${attributes.sn}`,
                    email: attributes.email || attributes.mail || attributes.eduPersonPrincipalName,
                    roles: attributes.eduPersonAffiliation || [],
                    attributes: attributes,
                    firstLogin: true
                });
                await user.save();
            } else {
                // Update existing user attributes
                user.displayName = attributes.displayName || `${attributes.givenName} ${attributes.sn}`;
                user.email = attributes.email || attributes.mail || attributes.eduPersonPrincipalName;
                user.roles = attributes.eduPersonAffiliation || [];
                user.attributes = attributes;
                // Note: We don't reset firstLogin here, it should be set to false after they see the welcome screen
                await user.save();
            }

            // Pass isNewUser flag to the request via the user object (temporarily)
            // or we can just rely on user.firstLogin from the DB.
            // However, if we want to show it ONLY on the very first login session,
            // we might want to handle that in the route.
            // For now, let's rely on the DB field.

            return done(null, user);
        } catch (err) {
            return done(err);
        }
    });

    passport.use(ubcStrategy);
    return ubcStrategy;
};
