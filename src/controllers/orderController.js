const orderModel = require('../models/orderModel');

function calculateCartTotal(cart) {
    return cart.reduce(function (sum, item) {
        return sum + Number(item.price) * Number(item.quantity);
    }, 0);
}

// [GET] /orders/checkout
function getCheckoutPage(req, res) {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const cart = req.session.cart || [];
    if (cart.length === 0) {
        return res.redirect('/cart');
    }

    const totalPrice = calculateCartTotal(cart);

    res.render('checkout', {
        title: 'Thanh toán đơn hàng',
        user: req.session.user,
        cart: cart,
        totalPrice: totalPrice
    });
}

// [POST] /orders/checkout
async function postCheckout(req, res) {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    const cart = req.session.cart || [];
    if (cart.length === 0) {
        return res.redirect('/cart');
    }

    const customerName = (req.body.customer_name || '').trim();
    const customerPhone = (req.body.customer_phone || '').trim();
    const shippingAddress = (req.body.shipping_address || '').trim();
    const paymentMethod = req.body.payment_method === 'bank_transfer' ? 'bank_transfer' : 'cod';
    const totalAmount = calculateCartTotal(cart);

    // Kiểm tra dữ liệu đầu vào
    if (!customerName || !customerPhone || !shippingAddress) {
        return res.render('checkout', {
            title: 'Thanh toán đơn hàng',
            user: req.session.user,
            cart: cart,
            totalPrice: totalAmount,
            errorMessage: 'Vui lòng nhập đầy đủ họ tên, số điện thoại và địa chỉ nhận hàng!',
            formData: {
                customer_name: customerName,
                customer_phone: customerPhone,
                shipping_address: shippingAddress
            },
            isBankTransferSelected: paymentMethod === 'bank_transfer'
        });
    }

    try {
        const orderData = {
            user_id: req.session.user.id,
            customer_name: customerName,
            customer_phone: customerPhone,
            shipping_address: shippingAddress,
            total_amount: totalAmount,
            payment_method: paymentMethod
        };

        const orderId = await orderModel.createOrder(orderData, cart);

        // Xóa giỏ hàng sau khi lưu đơn hàng thành công
        req.session.cart = [];

        return res.render('checkout', {
            title: 'Đặt hàng thành công',
            orderSuccess: true,
            orderId: orderId,
            customerName: customerName,
            totalPrice: totalAmount,
            isBankTransfer: paymentMethod === 'bank_transfer'
        });
    } catch (error) {
        console.error('Lỗi khi tạo đơn hàng:', error);

        return res.render('checkout', {
            title: 'Thanh toán đơn hàng',
            user: req.session.user,
            cart: cart,
            totalPrice: totalAmount,
            errorMessage: error.message || 'Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại!',
            formData: {
                customer_name: customerName,
                customer_phone: customerPhone,
                shipping_address: shippingAddress
            },
            isBankTransferSelected: paymentMethod === 'bank_transfer'
        });
    }
}

// [GET] /orders/my-orders
async function getMyOrdersPage(req, res) {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    try {
        const userId = req.session.user.id;
        const orders = await orderModel.getOrdersByUserId(userId);

        for (let i = 0; i < orders.length; i++) {
            const currentOrder = orders[i];
            currentOrder.isBankTransfer = currentOrder.payment_method === 'bank_transfer';
            currentOrder.isUnpaid = currentOrder.payment_status === 'unpaid';
            currentOrder.isWaitingConfirm = currentOrder.payment_status === 'waiting_confirm';
            currentOrder.isPaid = currentOrder.payment_status === 'paid';
        }

        res.render('myOrders', {
            title: 'Đơn hàng của tôi',
            user: req.session.user,
            orders: orders
        });
    } catch (error) {
        console.error('Lỗi khi tải lịch sử đơn hàng:', error);
        res.status(500).send('Có lỗi xảy ra khi tải lịch sử đơn hàng!');
    }
}

// [POST] /orders/confirm-transfer/:id
async function postConfirmTransfer(req, res) {
    if (!req.session.user) {
        return res.redirect('/auth/login');
    }

    try {
        const orderId = req.params.id;
        const userId = req.session.user.id;

        await orderModel.confirmCustomerTransfer(orderId, userId);
        return res.redirect('/orders/my-orders');
    } catch (error) {
        console.error('Lỗi khi xác nhận chuyển khoản:', error);
        return res.status(500).send('Có lỗi xảy ra khi xác nhận thanh toán!');
    }
}

module.exports = {
    getCheckoutPage,
    postCheckout,
    getMyOrdersPage,
    postConfirmTransfer
};