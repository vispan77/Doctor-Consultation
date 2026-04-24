const express = require('express');
const paymentRouter = express.Router();
const Razorpay = require('razorpay');
const { protected, requireRole } = require("../middleware/auth");
const { body } = require("express-validator");
const validate = require('../middleware/validate');
const {createPayment, verifyPayment} = require('../controllers.js/paymentController');




//route for create razorPay order
paymentRouter.post("/create-order", protected, requireRole("patient"),
    [
        body("appointmentId").isMongoId().withMessage("valid appoitment ID is required")
    ],
    validate,
    createPayment
);


//route for verify razor pay order
paymentRouter.post("/verify-payment", protected, requireRole("patient"),
    [
        body("appointmentId").isMongoId().withMessage("valid appoitment ID is required"),
        body("razorpay_order_id").isString().withMessage("Razorpay order id is require"),
        body("razorpay_payment_id").isString().withMessage("Razorpay payment id is require"),
        body("razorpay_signature").isString().withMessage("Razorpay razorpay_signature is require"),
    ],
    validate,
    verifyPayment
);

module.exports = paymentRouter;