// middleware/roleMiddleware.js
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        // req.user waxaa soo geliyay mid-kii hore ee 'protect'
        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: `Qalad: Doorkaaga (${req.user?.role || 'Lama aqoonsan'}) ruqsad u laha inuu galo qaybtan sxb!`
            });
        }
        next();
    };
};

module.exports = { authorizeRoles };