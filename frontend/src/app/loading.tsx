import { SnowflakeLoader } from '@/components/ui/SnowflakeLoader';

export default function Loading() {
  return (
    <div className="winter-night-surface flex min-h-screen items-center justify-center bg-snow dark:bg-[#08182B]">
      <SnowflakeLoader label="Loading FestiSync…" />
    </div>
  );
}
