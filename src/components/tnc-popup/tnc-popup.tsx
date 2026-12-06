import DOMPurify from 'dompurify';
import { useCallback, useState } from 'react';
import type { TnCModel } from '../../model/common-model';
import { Drawer, ScrollPercentageCard } from 'sc-nitro-ui-web';
import { TNC_VALUES } from '../../assets/lang/en/json/constants.json';
import TrustPoint from 'sc-nitro-icons/dist/generated/icons/single-color-icons/TrustPoint';

type TncPopupProps = {
  activeTnc: TnCModel | null;
  onclickEvent: (item?: TnCModel) => void;
};

// type TncSection = { heading?: string; content?: string | string[] };
type TncItem = {
  title?: string;
  termName?: string;
  className?: string;
  termContent?: string | string[];
};
type TncJson = { terms?: TncItem[][] };

// Bundle all local TnC JSON files; keys are paths relative to this file
const tncFiles = import.meta.glob<TncJson>('../../assets/lang/en/json/tnc/*.json', {
  eager: true,
  import: 'default',
});

/**
 * Resolves a termPdf path (e.g. ../assets/lang/en/json/tnc/tnc002.json) to its JSON content.
 * @param termPdf - path string stored in the TnC item
 * @returns JSON content or null when not found
 */
const getTncJson = (termPdf?: string | null): TncJson | null => {
  if (!termPdf || typeof termPdf !== 'string') return null;
  const fileName = termPdf.split('/').pop();
  const key = Object.keys(tncFiles).find((k) => k.endsWith(`/${fileName}`));
  return key ? tncFiles[key] : null;
};

const toLines = (content?: string | string[]): string[] =>
  Array.isArray(content) ? content : content ? [content] : [];

/**
 * Sanitizes an HTML string, keeping the tags already present in the JSON.
 * @param html - HTML fragment from termContent
 * @returns sanitized HTML
 */
const sanitize = (html: string): string => DOMPurify.sanitize(html);

/**
 * Builds a button label with the common TrustPoint icon before the text.
 * The library types its text props as string but renders any React node,
 * so the node is cast once here.
 * @param text - label text
 * @returns label node used for both completed and in-progress button states
 */
const buttonLabel = (text: string): string =>
  (
    <span className="tnc__accept-label">
      <TrustPoint />
      {text}
    </span>
  ) as unknown as string;

const TncPopup = ({ activeTnc, onclickEvent }: TncPopupProps) => {
  // Resolve the JSON file referenced by activeTnc.termPdf
  const tncData = getTncJson(activeTnc?.termPdf as string | undefined);
  const tncItem = tncData?.terms?.[0]?.[0] ?? null;

  const isChecked = Boolean(activeTnc?.checked);
  const termKey = `${activeTnc?.termPdf ?? ''}-${activeTnc?.termName ?? ''}-${isChecked}`;
  const [measurement, setMeasurement] = useState({ termKey: '', fits: false });
  const fitsWithoutScrolling = measurement.termKey === termKey && measurement.fits;

  const measureContent = useCallback(
    (content: HTMLDivElement | null) => {
      const container = content?.closest<HTMLElement>('[data-testid="scroll-container"]');
      if (!content || !container) return;

      const updateMeasurement = () => {
        const fits = container.clientHeight > 0 && container.scrollHeight <= container.clientHeight;
        setMeasurement((previous) =>
          previous.termKey === termKey && previous.fits === fits ? previous : { termKey, fits }
        );
      };

      updateMeasurement();
      const observer = new ResizeObserver(updateMeasurement);
      observer.observe(container);
      if (content.parentElement) observer.observe(content.parentElement);
      return () => observer.disconnect();
    },
    [termKey]
  );

  const handleAccept = () => {
    if (tncItem && typeof onclickEvent === 'function') {
      const updated = { ...activeTnc, checked: true } as TnCModel;
      onclickEvent(updated);
    }
  };

  return (
    <Drawer
      show={!!activeTnc}
      height={TNC_VALUES.NINETYFIVE_PERCENT}
      drawerClassName="tnc__pdf-drawer"
      // customRightBtn={
      //   <div className="download" onClick={(event) => downloadPDF(event as MouseEvent, activeTnc)}>
      //     Download
      //   </div>
      // }
      showLeftClose
      appendToRoot={true}
      closeOnOverlayClick={true}
      title={activeTnc?.termName ?? ''}
      items={[
        <ScrollPercentageCard
          // remount when the checked state or the term changes so internal progress resets
          key={`tnc-scroll-card-${termKey}`}
          buttonCompletedText={buttonLabel(TNC_VALUES.ACCEPT)}
          buttonInProgressText={buttonLabel(
            fitsWithoutScrolling ? TNC_VALUES.ACCEPT : TNC_VALUES.SCROLLDOWN
          )}
          className={`tnc__scroll-card${fitsWithoutScrolling ? ' tnc__scroll-card--complete' : ''}`}
          buttonProps={{
            type: 'button',
            enableProgress: !fitsWithoutScrolling,
            onClick: handleAccept,
          }}
        >
          <div className="tncTitle">{activeTnc?.termName ?? ''}</div>
          <div
            ref={measureContent}
            className={`tnc__content ${tncItem?.className ?? ''}`.trim()}
            key="tnc-content"
            dangerouslySetInnerHTML={{ __html: sanitize(toLines(tncItem?.termContent).join('')) }}
          />
        </ScrollPercentageCard>,
      ]}
      onClose={() => onclickEvent && onclickEvent()}
    />
  );
};

export default TncPopup;
