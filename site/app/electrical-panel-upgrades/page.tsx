import Trade, { tradeMetadata } from '@/app/_work/Trade';

export const metadata = tradeMetadata('panel');
export default function Page() {
  return <Trade id="panel" />;
}
