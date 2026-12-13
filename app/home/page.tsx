import type { Metadata } from 'next';
import { Landing } from '@/components/site/landing';

export const metadata: Metadata = {
  title: 'GCCI — Gujranwala Chamber of Commerce & Industry',
  description: 'Membership, services, buyer enquiries, SROs and events from the Gujranwala Chamber of Commerce & Industry — online, in English or Urdu.',
};

export default function HomePage() {
  return <Landing />;
}
