import Trade, { tradeMetadata } from '@/app/_work/Trade';

export const metadata = tradeMetadata('takeoff');
export default function Page() {
  return <Trade id="takeoff" />;
}
