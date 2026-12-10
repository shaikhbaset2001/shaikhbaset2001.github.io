import { PublicShowcaseView } from '@/components/PublicShowcaseView';
import { getPublicShowcaseBundle } from '@/lib/server/gasClient';

export const revalidate = 60;

export default async function PublicHomePage() {
  const result = await getPublicShowcaseBundle();
  const profile = result.data?.publicProfile || {};
  const projects = result.data?.publicProjects || [];
  const experience = result.data?.publicExperience || [];
  const writings = result.data?.writings || [];

  return (
    <PublicShowcaseView
      initialProfile={profile}
      initialProjects={projects}
      initialExperience={experience}
      initialWritings={writings}
    />
  );
}
