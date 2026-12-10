import type { Metadata } from 'next';
import { DashboardShell } from '@/components/DashboardShell';

export const metadata: Metadata = {
  title: 'Command Center — Shaikh Abdul Baset',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminDashboardPage() {
  return <DashboardShell />;
}
