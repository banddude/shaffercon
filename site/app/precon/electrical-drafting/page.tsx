import Trade, { tradeMetadata } from '@/app/_work/Trade';

export const metadata = tradeMetadata('drafting');
export default function Page() {
  return <Trade id="drafting" />;
}
