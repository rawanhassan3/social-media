import { EventEmitter } from "node:events";
import { sendMail } from "../services";
import { emailTemplate } from "../templates/templates";
import { eventsEnum } from "../enum";

export const eventEmitter = new EventEmitter();

eventEmitter.on(eventsEnum.signup.toString(), async ({ recipients, otp }) => {
  try {
    await sendMail({
      recipients,
      subject: "Verify your Social Connect email",
      html: emailTemplate({
        title: "Account Verification",
        message: "Use the verification code below to activate your account:",
        otp,
        expiresIn: "5 minutes"
      })
    });
  } catch (err: any) {
    console.error("Failed to send verification email:", err?.message ?? err);
  }
});

eventEmitter.on(eventsEnum.forget.toString(), async ({ recipients, otp }) => {
  try {
    await sendMail({
      recipients,
      subject: "Password Reset Code",
      html: emailTemplate({
        title: "Reset Your Password",
        message: "Enter this one-time code to reset your password:",
        otp,
        expiresIn: "5 minutes"
      })
    });
  } catch (err: any) {
    console.error("Failed to send reset password email:", err?.message ?? err);
  }
});
