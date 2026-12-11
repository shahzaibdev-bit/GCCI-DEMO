'use client';
import { useParams } from 'next/navigation';
import { MemberProfile } from '@/components/modules/member-profile';

export default function Page() {
  const { id } = useParams<{ id: string }>();
  return <MemberProfile id={id} />;
}
