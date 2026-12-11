'use client';
import { useParams } from 'next/navigation';
import { ModuleRouter } from '@/components/modules/router';

export default function Page() {
  const { slug } = useParams<{ slug: string }>();
  return <ModuleRouter slug={slug} />;
}
