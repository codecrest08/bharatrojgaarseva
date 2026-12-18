import { absoluteUrl } from "@/lib/utils";
import {
  baseEmailTemplate,
  escapeHtml as h,
  sendAdminEmail,
  sendEmail,
} from "@/lib/email/mailer";

type Person = { fullName?: string; email?: string; registrationId?: string };

function statusLabel(status: string) {
  return status.replace(/_/g, " ").replace(/^\w/, (c) => c.toUpperCase());
}

export async function emailCandidateRegistration(candidate: Person) {
  if (candidate.email) {
    await sendEmail({
      to: candidate.email,
      toggle: "candidateRegistration",
      subject: "भारत रोजगार मंच – Registration confirmed",
      emailType: "candidate_registration",
      html: baseEmailTemplate(
        "Registration confirmed",
        `<p>Dear ${h(candidate.fullName)},</p>
         <p>Your registration ID is <strong>${h(candidate.registrationId)}</strong>. Please keep it safe — you will need it to apply for jobs.</p>
         <p>Our team will connect with you about suitable opportunities.</p>`
      ),
      payload: { registrationId: candidate.registrationId },
    });
  }
  await sendAdminEmail({
    toggle: "candidateRegistration",
    subject: `New candidate registration: ${candidate.fullName}`,
    emailType: "admin_candidate_registration",
    html: baseEmailTemplate(
      "New candidate registration",
      `<p><strong>${h(candidate.fullName)}</strong> (${h(candidate.registrationId)}) just registered.</p>
       <p><a href="${absoluteUrl("/admin/candidates")}">Open candidates</a></p>`
    ),
  });
}

export async function emailEmployerReceived(request: {
  companyName?: string;
  contactPerson?: string;
  email?: string;
}) {
  if (request.email) {
    await sendEmail({
      to: request.email,
      toggle: "employerRegistration",
      subject: "भारत रोजगार मंच – Employer enquiry received",
      emailType: "employer_registration",
      html: baseEmailTemplate(
        "Employer enquiry received",
        `<p>Dear ${h(request.contactPerson)},</p>
         <p>We received your employer registration request for <strong>${h(request.companyName)}</strong>. Our team will review it shortly.</p>`
      ),
    });
  }
  await sendAdminEmail({
    toggle: "employerRegistration",
    subject: `New employer request: ${request.companyName}`,
    emailType: "admin_employer_registration",
    html: baseEmailTemplate(
      "New employer request",
      `<p><strong>${h(request.companyName)}</strong> submitted an employer enquiry.</p>
       <p><a href="${absoluteUrl("/admin/employers")}">Review requests</a></p>`
    ),
  });
}

export async function emailEmployerDecision(
  request: { companyName?: string; contactPerson?: string; email?: string },
  decision: "approved" | "rejected",
  note?: string
) {
  if (!request.email) return;
  const approved = decision === "approved";
  await sendEmail({
    to: request.email,
    toggle: "employerDecision",
    subject: `भारत रोजगार मंच – Employer request ${decision}`,
    emailType: `employer_${decision}`,
    html: baseEmailTemplate(
      approved ? "Employer request approved" : "Employer request update",
      `<p>Dear ${h(request.contactPerson)},</p>
       <p>${
         approved
           ? `Your request for <strong>${h(request.companyName)}</strong> has been approved. Our team will contact you to finalize hiring details.`
           : `After review, we are unable to proceed with the request for <strong>${h(request.companyName)}</strong> at this time.`
       }</p>
       ${note ? `<p>${h(note)}</p>` : ""}`
    ),
  });
}

export async function emailApplicationReceived(input: {
  candidate: Person;
  jobTitle: string;
  companyName?: string;
}) {
  if (input.candidate.email) {
    await sendEmail({
      to: input.candidate.email,
      toggle: "jobApplication",
      subject: `Application received – ${input.jobTitle}`,
      emailType: "application_confirmation",
      html: baseEmailTemplate(
        "Application received",
        `<p>Dear ${h(input.candidate.fullName)},</p>
         <p>We received your application for <strong>${h(input.jobTitle)}</strong>${
           input.companyName ? ` at ${h(input.companyName)}` : ""
         }. We will update you on the next steps.</p>`
      ),
    });
  }
  await sendAdminEmail({
    toggle: "jobApplication",
    subject: `New application: ${input.jobTitle}`,
    emailType: "admin_application",
    html: baseEmailTemplate(
      "New job application",
      `<p>${h(input.candidate.fullName)} applied for <strong>${h(input.jobTitle)}</strong>.</p>
       <p><a href="${absoluteUrl("/admin/applications")}">Open applications</a></p>`
    ),
  });
}

export async function emailApplicationStatus(input: {
  candidate: Person;
  jobTitle: string;
  status: string;
  interviewAt?: Date | string | null;
  note?: string;
}) {
  if (!input.candidate.email) return;
  const interview = input.status === "interview_scheduled" && input.interviewAt;
  await sendEmail({
    to: input.candidate.email,
    toggle: interview ? "interviewScheduling" : "applicationStatus",
    subject: interview
      ? `Interview scheduled – ${input.jobTitle}`
      : `Application update – ${input.jobTitle}`,
    emailType: interview ? "interview_scheduled" : "application_status",
    html: baseEmailTemplate(
      interview ? "Interview scheduled" : "Application status updated",
      `<p>Dear ${h(input.candidate.fullName)},</p>
       <p>Your application for <strong>${h(input.jobTitle)}</strong> is now: <strong>${h(
         statusLabel(input.status)
       )}</strong>.</p>
       ${
         interview
           ? `<p>Interview: <strong>${h(
               new Date(input.interviewAt as string).toLocaleString("en-IN", {
                 dateStyle: "full",
                 timeStyle: "short",
                 timeZone: "Asia/Kolkata",
               })
             )}</strong></p>`
           : ""
       }
       ${input.note ? `<p>${h(input.note)}</p>` : ""}`
    ),
  });
}

export async function emailEventRegistration(input: {
  candidate: Person;
  eventTitle: string;
  registrationId: string;
}) {
  if (!input.candidate.email) return;
  await sendEmail({
    to: input.candidate.email,
    toggle: "eventRegistration",
    subject: `Event registration – ${input.eventTitle}`,
    emailType: "event_registration",
    html: baseEmailTemplate(
      "Event registration confirmed",
      `<p>Dear ${h(input.candidate.fullName)},</p>
       <p>You are registered for <strong>${h(input.eventTitle)}</strong>. Your registration number is <strong>${h(
         input.registrationId
       )}</strong>.</p>`
    ),
  });
}

export async function emailContactNotification(input: {
  name: string;
  subject?: string;
  message: string;
}) {
  await sendAdminEmail({
    toggle: "contactNotification",
    subject: `New enquiry: ${input.subject || input.name}`,
    emailType: "admin_contact",
    html: baseEmailTemplate(
      "New contact enquiry",
      `<p><strong>${h(input.name)}</strong></p><p>${h(input.message)}</p>
       <p><a href="${absoluteUrl("/admin/enquiries")}">Open enquiries</a></p>`
    ),
  });
}

export async function emailEmploymentEnquiryNotification(input: {
  id: string;
  trade: string;
  name: string;
  mobile: string;
  gender: string;
  dateOfBirth: string;
  age?: number;
  cityState: string;
  qualification: string;
  interestedCountry: string;
  preferredWork: string;
  workExperience: string;
  hasPassport: boolean;
  hasAadhaarCopy: boolean;
  hasPassportCopy: boolean;
}) {
  const rows = [
    ["Trade", input.trade],
    ["Full name", input.name],
    ["Mobile number", input.mobile],
    ["Gender", input.gender],
    ["Date of birth", input.dateOfBirth],
    ["Age", input.age === undefined ? "" : String(input.age)],
    ["Current city and state", input.cityState],
    ["Educational qualification", input.qualification],
    ["Interested country", input.interestedCountry],
    ["Preferred type of work", input.preferredWork],
    ["Work experience", input.workExperience],
    ["Passport available", input.hasPassport ? "Yes" : "No"],
    ["Aadhaar copy", input.hasAadhaarCopy ? "Uploaded securely" : "Not provided"],
    ["Passport copy", input.hasPassportCopy ? "Uploaded securely" : "Not provided"],
  ];

  return sendAdminEmail({
    toggle: "contactNotification",
    subject: `New employment enquiry: ${input.name || "Details not provided"}`,
    emailType: "admin_employment_enquiry",
    payload: { enquiryId: input.id },
    html: baseEmailTemplate(
      "New employment enquiry",
      `<table role="presentation" style="width:100%;border-collapse:collapse;">${rows
        .map(
          ([label, value]) =>
            `<tr><th align="left" style="padding:8px;border-bottom:1px solid #E5E7EB;">${h(label)}</th><td style="padding:8px;border-bottom:1px solid #E5E7EB;">${h(value)}</td></tr>`
        )
        .join("")}</table>
       <p>Uploaded identity documents are private. Sign in with an authorized admin account to view them.</p>
       <p><a href="${h(absoluteUrl(`/admin/enquiries/${input.id}`))}">Review enquiry securely</a></p>`
    ),
  });
}

export async function emailPasswordReset(to: string, name: string, resetUrl: string) {
  return sendEmail({
    to,
    subject: "Reset your भारत रोजगार मंच admin password",
    emailType: "password_reset",
    html: baseEmailTemplate(
      "Reset your password",
      `<p>Hello ${h(name)},</p>
       <p>We received a request to reset your admin password. This link expires in 30 minutes.</p>
       <p><a href="${h(resetUrl)}" style="display:inline-block;background:#EA580C;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;">Reset password</a></p>
       <p>If you did not request this, you can ignore this email.</p>`
    ),
  });
}
