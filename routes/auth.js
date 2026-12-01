var express = require('express');
var passport = require('../config/passport');

var router = express.Router();

var ERRORS = {
    failed: 'Login failed. Please try again.',
    google: 'Google login isn\'t set up yet.',
    github: 'GitHub login isn\'t set up yet.'
};

router.get('/login', function (req, res) {
    if (req.isAuthenticated()) return res.redirect('/books');
    res.render('login', { title: 'Log In', active: 'login', error: ERRORS[req.query.error] || null });
});

function start(provider, scope) {
    return function (req, res, next) {
        if (!passport._strategy(provider)) return res.redirect('/login?error=' + provider);
        passport.authenticate(provider, { scope: scope })(req, res, next);
    };
}

function callback(provider) {
    return passport.authenticate(provider, {
        successRedirect: '/books',
        failureRedirect: '/login?error=failed'
    });
}

router.get('/auth/google', start('google', ['profile']));
router.get('/auth/google/callback', callback('google'));

router.get('/auth/github', start('github', ['read:user']));
router.get('/auth/github/callback', callback('github'));

router.post('/logout', function (req, res, next) {
    req.logout(function (err) {
        if (err) return next(err);
        res.redirect('/');
    });
});

module.exports = router;
