import Trade, { tradeMetadata } from '@/app/_work/Trade';

export const metadata = tradeMetadata('estimate');
export default function Page() {
  return <Trade id="estimate" />;
}
