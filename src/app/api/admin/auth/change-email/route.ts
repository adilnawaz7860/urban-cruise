import { NextRequest } from "next/server";
import crypto from "crypto";
import { z } from "zod";
import { requireAdmin, ok, fail, ApiError } from "@/lib/server/api-helpers";
import { Admin } from "@/lib/server/models/Admin";
import { sendEmailChangeOtp, sendEmailChangedNotice } from "@/lib/server/email";

const OTP_MINUTES = 10;
const MAX_ATTEMPTS = 5;
const RESEND_SECONDS = 60;
const PENDING_FIELDS = "+emailChangeAddress +emailChangeOtp +emailChangeExpires +emailChangeAttempts +emailChangeSentAt";
const CLEAR_PENDING = {
  emailChangeAddress: 1,
  emailChangeOtp: 1,
  emailChangeExpires: 1,
  emailChangeAttempts: 1,
  emailChangeSentAt: 1,
} as const;

const hashOtp = (otp: string) => crypto.createHash("sha256").update(otp).digest("hex");

const requestSchema = z.object({
  newEmail: z.string().trim().toLowerCase().pipe(z.string().email("Enter a valid email address")),
  currentPassword: z.string().min(1),
});

/** Step 1: check the password and email a one-time code to the new address. */
export async function POST(request: NextRequest) {
  try {
    const sessionAdmin = await requireAdmin();
    const { newEmail, currentPassword } = requestSchema.parse(await request.json());

    const admin = await Admin.findById(sessionAdmin._id).select(`+password ${PENDING_FIELDS}`);
    if (!admin) throw ApiError.unauthorized();
    if (!(await admin.comparePassword(currentPassword))) {
      throw ApiError.badRequest("Current password is incorrect");
    }
    if (newEmail === admin.email) throw ApiError.badRequest("This is already your email");
    if (await Admin.exists({ email: newEmail })) {
      throw ApiError.conflict("Another admin already uses this email");
    }

    const sinceLast = Date.now() - (admin.emailChangeSentAt?.getTime() ?? 0);
    if (sinceLast < RESEND_SECONDS * 1000) {
      const wait = Math.ceil((RESEND_SECONDS * 1000 - sinceLast) / 1000);
      throw new ApiError(429, `Please wait ${wait} seconds before asking for a new code`);
    }

    const otp = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
    try {
      await sendEmailChangeOtp(newEmail, otp, OTP_MINUTES);
    } catch (err) {
      console.error("OTP email failed:", err);
      throw new ApiError(502, "Could not send the code. Check the email address and the server's email settings.");
    }

    await Admin.updateOne(
      { _id: admin._id },
      {
        emailChangeAddress: newEmail,
        emailChangeOtp: hashOtp(otp),
        emailChangeExpires: new Date(Date.now() + OTP_MINUTES * 60 * 1000),
        emailChangeAttempts: 0,
        emailChangeSentAt: new Date(),
      }
    );

    return ok(null, `A 6-digit code was sent to ${newEmail}`);
  } catch (err) {
    return fail(err);
  }
}

const confirmSchema = z.object({
  otp: z.string().trim().regex(/^\d{6}$/, "Enter the 6-digit code"),
});

/** Step 2: verify the code and switch to the new email. */
export async function PATCH(request: NextRequest) {
  try {
    const sessionAdmin = await requireAdmin();
    const { otp } = confirmSchema.parse(await request.json());

    const admin = await Admin.findById(sessionAdmin._id).select(PENDING_FIELDS);
    if (!admin) throw ApiError.unauthorized();
    const { emailChangeAddress: newEmail, emailChangeOtp, emailChangeExpires } = admin;
    if (!newEmail || !emailChangeOtp || !emailChangeExpires || emailChangeExpires.getTime() < Date.now()) {
      throw ApiError.badRequest("The code has expired. Please request a new one.");
    }

    // Count the attempt in one database step so parallel guesses can't exceed the limit
    const counted = await Admin.updateOne(
      { _id: admin._id, emailChangeAttempts: { $lt: MAX_ATTEMPTS } },
      { $inc: { emailChangeAttempts: 1 } }
    );
    if (counted.modifiedCount === 0) {
      throw ApiError.badRequest("Too many wrong attempts. Please request a new code.");
    }
    if (!crypto.timingSafeEqual(Buffer.from(hashOtp(otp)), Buffer.from(emailChangeOtp))) {
      throw ApiError.badRequest("Incorrect code");
    }
    if (await Admin.exists({ email: newEmail })) {
      throw ApiError.conflict("Another admin already uses this email");
    }

    const oldEmail = admin.email;
    // Any password reset link sent to the old address stops working too
    await Admin.updateOne(
      { _id: admin._id },
      { $set: { email: newEmail }, $unset: { ...CLEAR_PENDING, passwordResetToken: 1, passwordResetExpires: 1 } }
    );
    await sendEmailChangedNotice(oldEmail, newEmail);

    return ok({ email: newEmail }, "Email changed. Use the new email to log in.");
  } catch (err) {
    return fail(err);
  }
}
