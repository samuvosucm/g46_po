
function isEmpleado(req, res, next) {
    if (req.session.user && req.session.user.rol === 'empleado') {
        return next();
    }

    if (req.xhr || req.headers.accept.indexOf('html') !== -1) {
        return res.send(`<script>window.location.href='/auth/login';</script>`);
    }

    res.redirect('/auth/login');
}

module.exports = isEmpleado;
