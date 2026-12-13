'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { EmptyState, Button } from '@/components/ui';
import { GenericModule } from './generic';
import { GENERIC } from './configs';
import { MembersModule } from './members';
import { BillingModule } from './billing';
import { ServicesModule } from './services';
import { CertificatesModule } from './certificates';
import { CorrespondenceModule } from './correspondence';
import { ApprovalsModule } from './approvals';
import { ElectionsModule } from './elections';
import { AccountsModule } from './accounts';
import { SecurityModule } from './security';
import { AiCentreModule } from './ai-centre';
import { CommitteesModule, DirectoryModule, ExhibitionsModule, PortalAdminModule, QueueModule, ReportsModule } from './ops';

const CUSTOM: Record<string, React.ComponentType> = {
  portal: PortalAdminModule,
  members: MembersModule,
  services: ServicesModule,
  certificates: CertificatesModule,
  correspondence: CorrespondenceModule,
  elections: ElectionsModule,
  approvals: ApprovalsModule,
  committees: CommitteesModule,
  security: SecurityModule,
  queue: QueueModule,
  exhibitions: ExhibitionsModule,
  accounts: AccountsModule,
  billing: BillingModule,
  directory: DirectoryModule,
  reports: ReportsModule,
  assistant: AiCentreModule,
};

export function ModuleRouter({ slug }: { slug: string }) {
  const Custom = CUSTOM[slug];
  const config = GENERIC[slug];
  return (
    <Suspense fallback={null}>
      {Custom ? <Custom key={slug} /> : config ? <GenericModule key={slug} config={config} /> : (
        <EmptyState title="This page does not exist" detail={`No module is registered at /${slug}.`} action={<Link href="/"><Button>Back to dashboard</Button></Link>} />
      )}
    </Suspense>
  );
}
