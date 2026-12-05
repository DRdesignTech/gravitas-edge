import { redirect } from 'next/navigation';
import { recruiterRegisterPath } from '@/components/recruiter-components/register/steps';

export default function RecruiterRegisterIndexRoute() {
  redirect(recruiterRegisterPath(1));
}
