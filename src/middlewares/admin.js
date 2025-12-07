function isAdmin(req, res, next) {
    if (req.session.user && req.session.user.rol === 'admin') {
        return next();
    }

    if (req.xhr || req.headers.accept.indexOf('html') !== -1) {
        // Devuelve un script que redirige al login
        return res.send(`<script>window.location.href='/auth/login';</script>`);
    }

    res.redirect('/auth/login');
}

module.exports = isAdmin;
