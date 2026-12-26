import type { ReactNode } from 'react';

/** `id` là phần cuối của #/settings/<id>, để tab Tôi mở thẳng tới. */
export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={`settings-${id}`} className="flex shrink-0 scroll-mt-4 flex-col gap-2.5">
      <h2 className="text-[17px] font-bold">{title}</h2>
      {children}
    </section>
  );
}
