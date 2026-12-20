import Trade, { tradeMetadata } from '@/app/_work/Trade';

export const metadata = tradeMetadata('rewire');
export default function Page() {
  return <Trade id="rewire" />;
}
