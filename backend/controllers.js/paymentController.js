const Razorpay = require('razorpay');
const Appointment = require('../models/Appointment');
const crypto = require("crypto");

//this came from the npm documentation
const razorPay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET,
});


//controller for creating order 
const createPayment = async (req, res) => {
  try {
    const { appointmentId } = req.body;

    //find appointment
    const appointment = await Appointment.findById(appointmentId)
      .populate("doctorId", "name specialization")
      .populate("patientId", "name email phone");

    if (!appointment) {
      return res.notFound("Appointemnt not found");
    }

    //check if the patient id and the loged in user is same or not
    if (appointment.patientId._id.toString() !== req.auth.id) {
      return res.forbidden("Access denined");
    }

    //check if the user is already paid or not 
    if (appointment.paymentStatus === "Paid") {
      return res.badRequest("Payment alredy complted");
    }

    //create razor pay order
    const order = await razorPay.orders.create({
      amount: appointment.totalAmount * 100,
      currency: "INR",
      receipt: `appointement_${appointmentId}`,
      notes: {
        appointmentId: appointmentId,
        doctorName: appointment.doctorId.name,
        patientName: appointment.patientId.name,
        consultationType: appointment.consultationType,
        date: appointment.date,
        slotStart: appointment.slotStartIso,
        slotEnd: appointment.slotEndIso,
      },
    });

    res.ok(
      {
        orderId: order.id,
        amount: appointment.totalAmount,
        currency: "INR",
        key: process.env.RAZORPAY_KEY_ID,
      },
      "Payment order created successfully"
    );

  } catch (error) {
    res.serverError("Failed to create paymnet order ", [error.message]);
  }
}


const verifyPayment = async (req, res) => {
  try {
    const { appointmentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    //find appointment
    const appointment = await Appointment.findById(appointmentId)
      .populate("doctorId", "name specialization")
      .populate("patientId", "name email phone");

    if (!appointment) {
      return res.notFound("Appointemnt not found");
    }

    //check if the patient id and the loged in user is same or not
    if (appointment.patientId._id.toString() !== req.auth.id) {
      return res.forbidden("Access denined");
    }

    //verify the razorpaySignature
    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).
      update(body.toString()).digest("hex");

    const isAuthenticate = expectedSignature === razorpay_signature;
    if (!isAuthentic) {
      return res.badRequest("paymnet varification failed");
    }

    appointment.paymentStatus = "Paid";
    appointment.paymentMethod = "RazorPay";
    appointment.razorpayPaymentId = razorpay_payment_id;
    appointment.razorpayOrderId = razorpay_order_id;
    appointment.razorpaySignature = razorpay_signature;
    appointment.paymentDate = new Date();

    await appointment.save();

    await appointment.populate("doctorId", "name specialization fees hospitalInfo profileImage");
    await appointment.populate("patientId", "name email phone profileImage");

    res.ok(
      appointment,
      "Payment verified and appointment confirmed succesfully"
    );




  } catch (error) {
    res.serverError("Failed to verify paymnet ", [error.message]);
  }
}

module.exports = {
  createPayment,
  verifyPayment
};