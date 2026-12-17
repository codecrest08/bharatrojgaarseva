import { EnquiryForm } from "@/components/public/home/enquiry-form";
import { io } from "next/cache";

export const metadata = {
  title: "Employment Enquiry",
  description: "Submit an employment enquiry to Bharat Rojgar Seva.",
};

export default async function EnquiryPage() {
  await io();
  const today = new Date().toISOString().slice(0, 10);
  return <EnquiryForm today={today} />;
}
