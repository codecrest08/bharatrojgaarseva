"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const countries = [
  "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria", "Bahrain",
  "Bangladesh", "Belgium", "Bhutan", "Brazil", "Brunei", "Cambodia", "Canada", "Chile",
  "China", "Colombia", "Cyprus", "Czechia", "Denmark", "Egypt", "Ethiopia", "Finland",
  "France", "Georgia", "Germany", "Ghana", "Greece", "Hong Kong", "Hungary", "Iceland",
  "India", "Indonesia", "Iraq", "Ireland", "Israel", "Italy", "Japan", "Jordan", "Kenya",
  "Kuwait", "Lebanon", "Libya", "Malaysia", "Maldives", "Mauritius", "Mexico", "Myanmar",
  "Nepal", "Netherlands", "New Zealand", "Nigeria", "Norway", "Oman", "Pakistan",
  "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Saudi Arabia",
  "Singapore", "South Africa", "South Korea", "Spain", "Sri Lanka", "Sweden", "Switzerland",
  "Taiwan", "Tanzania", "Thailand", "Turkey", "Uganda", "Ukraine", "United Arab Emirates",
  "United Kingdom", "United States", "Vietnam", "Yemen", "Zimbabwe",
];

const inputClass =
  "h-11 w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-orange-400 focus:ring-2 focus:ring-orange-100";

const selectClass = `${inputClass} pr-8`;

function newSubmissionKey() {
  return crypto.randomUUID();
}

function ageFromDate(dateValue: string) {
  if (!dateValue) return "";
  const [year, month, day] = dateValue.split("-").map(Number);
  const now = new Date();
  let age = now.getUTCFullYear() - year;
  if (
    now.getUTCMonth() + 1 < month ||
    (now.getUTCMonth() + 1 === month && now.getUTCDate() < day)
  ) {
    age -= 1;
  }
  return age >= 0 ? String(age) : "";
}

export function EnquiryForm({ today }: { today: string }) {
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [hasPassport, setHasPassport] = useState("");
  const [submissionKey, setSubmissionKey] = useState(newSubmissionKey);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [applicationId, setApplicationId] = useState("");
  const [emailStatus, setEmailStatus] = useState<"sent" | "failed" | "not_configured" | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError("");
    setFieldErrors({});
    const form = event.currentTarget;

    try {
      const formData = new FormData(form);
      formData.set("submissionKey", submissionKey);
      const response = await fetch("/api/enquiries", { method: "POST", body: formData });
      const result = (await response.json()) as {
        ok?: boolean;
        error?: string;
        fieldErrors?: Record<string, string>;
        applicationId?: string;
        emailStatus?: "sent" | "failed" | "not_configured";
      };
      if (!response.ok || !result.ok) {
        setFieldErrors(result.fieldErrors || {});
        throw new Error(result.error || "We could not submit your enquiry. Please try again.");
      }
      setSubmitted(true);
      setApplicationId(result.applicationId || "");
      setEmailStatus(result.emailStatus || null);
      setSubmissionKey(newSubmissionKey());
      form.reset();
      setDateOfBirth("");
      setHasPassport("");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "We could not submit your enquiry. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <section id="enquiry" className="border-b border-orange-200/70 bg-[#FFF9F2] px-4 py-8 sm:px-6 lg:py-10">
        <div className="mx-auto max-w-3xl rounded-2xl border border-green-200 bg-white p-6 text-center shadow-sm sm:p-8">
          <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
          <h1 className="mt-3 text-2xl font-black text-slate-900">Enquiry received</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Thank you. Your details have been saved and our team will follow up with you.
          </p>
          {applicationId ? (
            <p className="mt-3 rounded-lg bg-orange-50 px-3 py-2 text-sm font-semibold text-slate-700">
              Application ID: <span className="font-mono">{applicationId}</span>
            </p>
          ) : null}
          {emailStatus && emailStatus !== "sent" ? (
            <p className="mt-2 text-xs text-slate-500">
              Your enquiry is safely recorded; email notification is pending configuration or retry.
            </p>
          ) : emailStatus === null ? (
            <p className="mt-2 text-xs text-slate-500">
              This enquiry was already recorded. Our team can access it securely in the admin panel.
            </p>
          ) : null}
        </div>
      </section>
    );
  }

  return (
    <section id="enquiry" className="border-b border-orange-200/70 bg-[#FFF9F2] px-4 py-8 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto mb-6 max-w-3xl text-center">
          <span className="inline-flex rounded-full border border-orange-200 bg-white px-3 py-1 text-xs font-bold text-orange-700">
            Employment enquiry
          </span>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Enquiry
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Tell us about your work preferences. Our team will contact you about suitable opportunities.
          </p>
        </div>

        <form
          onSubmit={submit}
          className="mx-auto grid max-w-5xl grid-cols-1 gap-x-5 gap-y-4 rounded-2xl border border-orange-200/80 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-6 lg:p-8"
          encType="multipart/form-data"
        >
          <input
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            className="absolute -left-[9999px] h-px w-px"
          />

          <div className="space-y-1.5">
            <Label htmlFor="enquiry-full-name">Full Name *</Label>
            <Input id="enquiry-full-name" name="fullName" autoComplete="name" required minLength={2} maxLength={120} className={inputClass} aria-invalid={Boolean(fieldErrors.fullName)} />
            {fieldErrors.fullName ? <p className="text-xs text-red-700" role="alert">{fieldErrors.fullName}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-mobile">Mobile Number *</Label>
            <Input
              id="enquiry-mobile"
              name="mobile"
              type="tel"
              autoComplete="tel"
              inputMode="tel"
              placeholder="+91 98765 43210"
              pattern="\+?[1-9][0-9\s()-]{7,20}"
              title="Enter a valid phone number including country code."
              required
              className={inputClass}
              aria-invalid={Boolean(fieldErrors.mobile)}
            />
            {fieldErrors.mobile ? <p className="text-xs text-red-700" role="alert">{fieldErrors.mobile}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-gender">Gender *</Label>
            <select id="enquiry-gender" name="gender" required defaultValue="" className={selectClass}>
              <option value="" disabled>Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
            {fieldErrors.gender ? <p className="text-xs text-red-700" role="alert">{fieldErrors.gender}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-dob">Date of Birth *</Label>
            <Input
              id="enquiry-dob"
              name="dateOfBirth"
              type="date"
              max={today}
              value={dateOfBirth}
              onChange={(event) => setDateOfBirth(event.target.value)}
              required
              className={inputClass}
              aria-invalid={Boolean(fieldErrors.dateOfBirth)}
            />
            {fieldErrors.dateOfBirth ? <p className="text-xs text-red-700" role="alert">{fieldErrors.dateOfBirth}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-age">Age</Label>
            <Input id="enquiry-age" value={ageFromDate(dateOfBirth)} readOnly placeholder="Calculated from date of birth" className={`${inputClass} bg-slate-50 text-slate-500`} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-city-state">Current City &amp; State *</Label>
            <Input id="enquiry-city-state" name="cityState" autoComplete="address-level2" required minLength={2} maxLength={160} className={inputClass} aria-invalid={Boolean(fieldErrors.cityState)} />
            {fieldErrors.cityState ? <p className="text-xs text-red-700" role="alert">{fieldErrors.cityState}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-qualification">Educational Qualification *</Label>
            <select id="enquiry-qualification" name="qualification" required defaultValue="" className={selectClass}>
              <option value="" disabled>Select qualification</option>
              <option>Below 10th</option>
              <option>10th Pass</option>
              <option>12th Pass</option>
              <option>ITI</option>
              <option>Diploma</option>
              <option>Graduate</option>
              <option>Postgraduate</option>
              <option>Other</option>
            </select>
            {fieldErrors.qualification ? <p className="text-xs text-red-700" role="alert">{fieldErrors.qualification}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-country">Interested Country *</Label>
            <Input id="enquiry-country" name="interestedCountry" list="enquiry-countries" autoComplete="off" placeholder="Search or type a country" required minLength={2} maxLength={100} className={inputClass} />
            <datalist id="enquiry-countries">
              {countries.map((country) => <option key={country} value={country} />)}
            </datalist>
            {fieldErrors.interestedCountry ? <p className="text-xs text-red-700" role="alert">{fieldErrors.interestedCountry}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-work">Preferred Type of Work *</Label>
            <select id="enquiry-work" name="preferredWork" required defaultValue="" className={selectClass}>
              <option value="" disabled>Select preferred work</option>
              <option>Construction</option>
              <option>Manufacturing</option>
              <option>Driving &amp; Transport</option>
              <option>Hospitality</option>
              <option>Healthcare</option>
              <option>Security</option>
              <option>Retail &amp; Sales</option>
              <option>Agriculture</option>
              <option>Other</option>
            </select>
            {fieldErrors.preferredWork ? <p className="text-xs text-red-700" role="alert">{fieldErrors.preferredWork}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-experience">Work Experience *</Label>
            <select id="enquiry-experience" name="workExperience" required defaultValue="" className={selectClass}>
              <option value="" disabled>Select experience</option>
              <option value="fresher">Fresher</option>
              <option value="experienced">Experienced</option>
            </select>
            {fieldErrors.workExperience ? <p className="text-xs text-red-700" role="alert">{fieldErrors.workExperience}</p> : null}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="enquiry-passport">Passport Available? *</Label>
            <select
              id="enquiry-passport"
              name="hasPassport"
              required
              value={hasPassport}
              onChange={(event) => setHasPassport(event.target.value)}
              className={selectClass}
            >
              <option value="" disabled>Select an option</option>
              <option value="yes">Yes</option>
              <option value="no">No</option>
            </select>
            {fieldErrors.hasPassport ? <p className="text-xs text-red-700" role="alert">{fieldErrors.hasPassport}</p> : null}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="enquiry-aadhaar">Aadhaar Card (Optional)</Label>
            <Input id="enquiry-aadhaar" name="aadhaarFile" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className={`${inputClass} h-auto py-2`} />
            <p className="text-xs leading-relaxed text-slate-500">
              Optional. Upload only if needed for your enquiry. PDF, JPG or PNG, up to 5 MB.
            </p>
            {fieldErrors.aadhaarFile ? <p className="text-xs text-red-700" role="alert">{fieldErrors.aadhaarFile}</p> : null}
          </div>
          {hasPassport === "yes" ? (
            <div className="space-y-1.5">
              <Label htmlFor="enquiry-passport-copy">Passport Copy (Optional)</Label>
              <Input id="enquiry-passport-copy" name="passportFile" type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" className={`${inputClass} h-auto py-2`} />
              <p className="text-xs text-slate-500">PDF, JPG or PNG, up to 5 MB.</p>
              {fieldErrors.passportFile ? <p className="text-xs text-red-700" role="alert">{fieldErrors.passportFile}</p> : null}
            </div>
          ) : null}

          <label className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600 sm:col-span-2">
            <input type="checkbox" name="consentAccepted" value="yes" required className="mt-0.5 h-4 w-4 shrink-0 accent-orange-600" />
            <span>
              I consent to Bharat Rojgar Seva using these details to respond to my employment enquiry.
              Identity documents are optional and will only be accessible to authorized administrators.
            </span>
          </label>
          {fieldErrors.consentAccepted ? <p className="text-xs text-red-700 sm:col-span-2" role="alert">{fieldErrors.consentAccepted}</p> : null}

          {error ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-2" role="alert">
              {error}
            </p>
          ) : null}
          <div className="sm:col-span-2">
            <Button type="submit" disabled={submitting} className="w-full bg-[#16A34A] text-white hover:bg-[#15803D] sm:w-auto">
              {submitting ? "Submitting..." : "Submit enquiry"}
              <ArrowRight aria-hidden="true" />
            </Button>
          </div>
        </form>
      </div>
    </section>
  );
}
