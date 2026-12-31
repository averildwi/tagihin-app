'use client';

import { useState } from 'react';
import { Copy } from 'lucide-react';
import { ButtonApp } from '@/components/tagihin/button-app';
import { InlineNotice } from '@/components/tagihin/inline-notice';

export function ShareLinkButton({
  shareUrl,
  variant = 'soft',
  urlElementId = 'invoice-share-url',
}: {
  shareUrl: string;
  variant?: 'primary' | 'soft';
  urlElementId?: string;
}) {
  const [note, setNote] = useState<{ tone: 'success' | 'neutral'; text: string } | null>(null);

  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(shareUrl);
      setNote({ tone: 'success', text: 'Link publik disalin.' });
    } catch {
      const element = document.getElementById(urlElementId);
      if (element) {
        const range = document.createRange();
        range.selectNodeContents(element);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setNote({
        tone: 'neutral',
        text: 'Clipboard tidak tersedia. Pilih dan salin URL di atas.',
      });
    }
  }

  return (
    <div className="min-w-0">
      <ButtonApp
        type="button"
        variant={variant}
        onClick={() => void copy()}
        leftIcon={<Copy className="size-4 shrink-0" strokeWidth={1.8} aria-hidden="true" />}
        className="w-full tablet:w-auto"
      >
        Salin link publik
      </ButtonApp>
      {note ? (
        <InlineNotice tone={note.tone} className="mt-2.5">
          {note.text}
        </InlineNotice>
      ) : null}
    </div>
  );
}
