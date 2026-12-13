export const emailTemplate = ({
  title,
  message,
  otp,
  expiresIn = "10 minutes"
}: {
  title: string;
  message: string;
  otp?: number;
  expiresIn?: string;
}): string => {
  return `
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin:0; padding:0; background-color:#f1f5f9; font-family:'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color:#0f172a;">
    <div style="width:100%; padding:36px 16px; box-sizing:border-box;">
      <div style="max-width:560px; margin:0 auto; background:#ffffff; border:1px solid #e2e8f0; border-radius:14px; overflow:hidden;">
        <div style="background:#0f766e; padding:22px 24px; text-align:left;">
          <h1 style="margin:0; color:#ffffff; font-size:20px; font-weight:600;">${title}</h1>
        </div>
        <div style="padding:28px 24px;">
          <p style="margin:0 0 20px; font-size:15px; line-height:1.6; color:#334155;">${message}</p>
          ${otp ? `<div style="display:inline-block; padding:12px 24px; font-size:26px; font-weight:700; letter-spacing:5px; background:#f0fdfa; color:#0f766e; border:1px dashed #14b8a6; border-radius:8px;">${otp}</div>` : ""}
          <p style="margin:22px 0 0; font-size:13px; color:#64748b;">Valid for ${expiresIn}. If you did not request this code, you can ignore this email.</p>
        </div>
      </div>
    </div>
  </body>
  </html>
  `;
};
