import type { Metadata } from 'next';
import { PublicShowcaseView } from '@/components/PublicShowcaseView';
import { getPublicShowcaseBundle } from '@/lib/server/gasClient';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const bundle = await getPublicShowcaseBundle();
  const name = bundle.data.publicProfile.full_name || 'Public Showcase';
  const headline =
    bundle.data.publicProfile.headline ||
    'Public profile, writings, and published articles powered by LifeOS.';

  return {
    title: `${name} — Public Showcase`,
    description: headline,
    openGraph: {
      title: `${name} — Public Showcase`,
      description: headline,
      type: 'profile',
    },
  };
}

export default async function PublicPage() {
  const bundle = await getPublicShowcaseBundle();

  return (
    <PublicShowcaseView
      initialProfile={bundle.data.publicProfile}
      initialWritings={bundle.data.writings}
      configured={bundle.configured}
    />
  );
}
