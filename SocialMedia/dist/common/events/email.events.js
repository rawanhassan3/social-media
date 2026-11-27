"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.eventEmitter = void 0;
const node_events_1 = require("node:events");
const services_1 = require("../services");
const templates_1 = require("../templates/templates");
const enum_1 = require("../enum");
exports.eventEmitter = new node_events_1.EventEmitter();
exports.eventEmitter.on(enum_1.eventsEnum.signup.toString(), async ({ recipients, otp }) => {
    try {
        await (0, services_1.sendMail)({
            recipients,
            subject: "Welcome to my app",
            html: (0, templates_1.emailTemplate)({
                title: "Email verification",
                message: `Your OTP `,
                otp,
                expiresIn: "5 minutes"
            })
        });
    }
    catch (e) {
        console.log(e.message);
        console.log(e);
    }
});
exports.eventEmitter.on(enum_1.eventsEnum.forget.toString(), async ({ recipients, otp }) => {
    try {
        await (0, services_1.sendMail)({
            recipients,
            subject: "Forget password OTP",
            html: (0, templates_1.emailTemplate)({
                title: "Email verification",
                message: `Your OTP to reset your password`,
                otp,
                expiresIn: "5 minutes"
            })
        });
    }
    catch (e) {
        console.log(e.message);
        console.log(e);
    }
});
