import { mailOptions, transporter } from "../../../config/nodemailer";
import { rateLimit } from "../../../lib/rateLimit";

const CONTACT_MESSAGE_FIELDS = {
   name: "Name",
   email: "Email",
   subject: "Subject",
   message: "Message",
};

const MAX_FIELD_LENGTH = {
   name: 200,
   email: 254,
   subject: 300,
   message: 10000,
};

const escapeHtml = (value) =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

const validateFormData = (data) => {
   if (!data || typeof data !== "object") {
      return "Invalid form data";
   }

   for (const field of Object.keys(CONTACT_MESSAGE_FIELDS)) {
      if (typeof data[field] !== "string" || data[field].trim() === "") {
         return `${CONTACT_MESSAGE_FIELDS[field]} is required`;
      }
      if (data[field].length > MAX_FIELD_LENGTH[field]) {
         return `${CONTACT_MESSAGE_FIELDS[field]} is too long`;
      }
   }

   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      return 'Invalid email address';
   }

   return null;
};

// Only known fields, so extra keys in the request body never reach the email.
const generateEmailContent = (data) => {
   const fields = Object.entries(CONTACT_MESSAGE_FIELDS);
   const stringData = fields.reduce(
       (str, [key, label]) =>
           (str += `${label}: \n${data[key]} \n \n`),
       ""
   );
   const htmlData = fields.reduce((str, [key, label]) => {
      return (str += `<h3 class="form-heading" align="left">${label}</h3><p class="form-answer" align="left">${escapeHtml(data[key])}</p>`);
   }, "");

   return {
      text: stringData,
      html: `<!doctypehtml><title></title><meta charset=utf-8><meta content="width=device-width,initial-scale=1"name=viewport><meta content="IE=edge"http-equiv=X-UA-Compatible><style>a,body,table,td{-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%}table{border-collapse:collapse!important}body{height:100%!important;margin:0!important;padding:0!important;width:100%!important}@media screen and (max-width:525px){.wrapper{width:100%!important;max-width:100%!important}.responsive-table{width:100%!important}.padding{padding:10px 5% 15px 5%!important}.section-padding{padding:0 15px 50px 15px!important}}.form-container{margin-bottom:24px;padding:20px;border:1px dashed #ccc}.form-heading{color:#2a2a2a;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;font-weight:400;text-align:left;line-height:20px;font-size:18px;margin:0 0 8px;padding:0}.form-answer{color:#2a2a2a;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;font-weight:300;text-align:left;line-height:20px;font-size:16px;margin:0 0 24px;padding:0}div[style*="margin: 16px 0;"]{margin:0!important}</style><body style=margin:0!important;padding:0!important;background:#fff><div style=display:none;font-size:1px;color:#fefefe;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden></div><table border=0 cellpadding=0 cellspacing=0 width=100%><tr><td class=section-padding style="padding:10px 15px 30px 15px"align=center bgcolor=#ffffff><table border=0 cellpadding=0 cellspacing=0 width=100% class=responsive-table style=max-width:500px><tr><td><table border=0 cellpadding=0 cellspacing=0 width=100%><tr><td><table border=0 cellpadding=0 cellspacing=0 width=100%><tr><td class="message-content padding"style=padding:0;font-size:16px;line-height:25px;color:#232323><h2>New Contact Message</h2><div class=form-container>${htmlData}</div></table></table></table></table>`,
   };
};

export const POST = async (req) => {
   const rateLimitResponse = await rateLimit(3, 60000)(req);

   if (rateLimitResponse) {
      return rateLimitResponse;
   }

   let data;

   try {
      data = await req.json();
   } catch (error) {
      return new Response(JSON.stringify({ message: "Invalid JSON" }), {
         status: 400,
      });
   }

   const validationError = validateFormData(data);
   if (validationError) {
      return new Response(JSON.stringify({ message: validationError }), {
         status: 400,
      });
   }

   try {
      await transporter.sendMail({
         ...mailOptions,
         ...generateEmailContent(data),
         subject: data.subject,
      });
      return new Response(JSON.stringify({ success: true }), {
         status: 200,
      });
   } catch (error) {
      // eslint-disable-next-line no-console
      console.error("Contact form send failed:", error);
      return new Response(JSON.stringify({ message: "Failed to send message" }), {
         status: 500,
      });
   }
};