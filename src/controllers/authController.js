const bcrypt = require('bcryptjs');
const userModel = require('../models/userModel');

const authController = {
    // [GET] /auth/register
    getRegisterPage(req, res) {
        res.render('auth/register', { title: 'Đăng ký tài khoản' });
    },

    // [POST] /auth/register
    async postRegister(req, res) {
        try {
            const { full_name, email, password } = req.body;

            if (!full_name || !email || !password) {
                return res.render('auth/register', {
                    title: 'Đăng ký tài khoản',
                    error: 'Vui lòng nhập đầy đủ thông tin!'
                });
            }

            const existingUser = await userModel.findByEmail(email.trim());
            if (existingUser) {
                return res.render('auth/register', {
                    title: 'Đăng ký tài khoản',
                    error: 'Email đã được sử dụng!'
                });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            await userModel.createUser({
                full_name: full_name.trim(),
                email: email.trim(),
                password: hashedPassword
            });

            res.redirect('/auth/login');
        } catch (error) {
            console.error('Lỗi đăng ký:', error);
            res.render('auth/register', {
                title: 'Đăng ký tài khoản',
                error: 'Có lỗi xảy ra, vui lòng thử lại!'
            });
        }
    },

    // [GET] /auth/login
    getLoginPage(req, res) {
        res.render('auth/login', { title: 'Đăng nhập' });
    },

    // [POST] /auth/login
    async postLogin(req, res) {
        try {
            const { email, password } = req.body;
            const user = await userModel.findByEmail(email ? email.trim() : '');

            if (!user || !(await bcrypt.compare(password, user.password))) {
                return res.render('auth/login', {
                    title: 'Đăng nhập',
                    error: 'Email hoặc mật khẩu không đúng!'
                });
            }

            // Lưu thông tin an toàn vào session (tuyệt đối không lưu password)
            req.session.user = {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                role: user.role
            };

            res.redirect('/');
        } catch (error) {
            console.error('Lỗi đăng nhập:', error);
            res.render('auth/login', {
                title: 'Đăng nhập',
                error: 'Có lỗi xảy ra, vui lòng thử lại!'
            });
        }
    },

    // [GET] /auth/logout
    logout(req, res) {
        req.session.destroy(() => {
            res.redirect('/');
        });
    }
};

module.exports = authController;