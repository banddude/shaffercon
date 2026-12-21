'use client';

import { Printer } from 'lucide-react';
import s from './guide.module.css';

export default function PrintActivity() {
  return (
    <button type="button" className={s.print} onClick={() => window.print()}>
      <Printer size={18} aria-hidden="true" /> Print activity
    </button>
  );
}
