"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendMail = void 0;
const nodemailer_1 = require("nodemailer");
const config_service_1 = require("../../config/config.service");
let transporter = (0, nodemailer_1.createTransport)({
    service: "gmail",
    auth: {
        user: config_service_1.APP_EMAIL,
        pass: config_service_1.APP_PASSWORD
    }
});
const sendMail = async ({ recipients, subject, attachments, html, text }) => {
    let info = await transporter.sendMail({
        from: `social media <${config_service_1.APP_EMAIL}>`,
        ...recipients,
        subject,
        text,
        html,
        attachments
    });
    console.log(info.accepted);
};
exports.sendMail = sendMail;
