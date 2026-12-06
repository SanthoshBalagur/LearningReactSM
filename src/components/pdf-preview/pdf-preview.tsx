import { Document, Page, pdfjs } from 'react-pdf';
import { useEffect, useRef, useState } from 'react';
import { UPLOAD, PDF_RESIZE_EVENT } from '../../assets/lang/en/json/constants.json';

/**
 * Configures the pdf.js worker source so PDF parsing/rendering runs off the main thread.
 * The worker file URL is resolved via Vite's `import.meta.url` bundling mechanism.
 */
pdfjs.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.min.mjs',
  import.meta.url
).toString();

/**
 * Renders a PDF (given as a URL/base64 string) inside a responsive container.
 * Automatically measures the wrapper width so every page scales to fit,
 * and re-renders once the total page count is known.
 */
const PdfPreview = ({ data }: { data: string }) => {
  /**
   * Hook: useRef
   * Reference to the wrapping <div>, used to measure the available width for
   * responsive page sizing.
   */
  const popupRef = useRef<HTMLDivElement>(null);

  /**
   * Hook: useState
   * Total number of pages in the loaded PDF, populated once the document
   * finishes loading successfully.
   */
  const [numPages, setNumPages] = useState<number>(0);

  /**
   * Hook: useState
   * Current measured width (in px) of the container, used to scale each
   * rendered PDF page via the `width` prop on `Page`.
   */
  const [containerWidth, setContainerWidth] = useState(0);

  /**
   * Method: onLoadSuccess
   * Callback fired by react-pdf's <Document> once the PDF has successfully
   * loaded. Stores the total page count so all pages can be rendered.
   */
  const onLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  /**
   * Hook: useEffect
   * Keeps `containerWidth` in sync with the actual rendered width of the
   * wrapper element, so PDF pages remain responsive when the window/container
   * is resized. Registers/cleans up a `resize` listener on mount/unmount.
   */
  useEffect(() => {
    const updateSize = () => {
      if (popupRef.current) {
        setContainerWidth(popupRef.current.offsetWidth);
      }
    };
    updateSize();
    window.addEventListener(PDF_RESIZE_EVENT, updateSize);
    return () => window.removeEventListener(PDF_RESIZE_EVENT, updateSize);
  }, []);

  return (
    <div ref={popupRef}>
      <Document
        file={`${data}`}
        onLoadSuccess={onLoadSuccess}
        loading={<p className="loading__pdf">{UPLOAD.PDF_LOADING_TEXT}</p>}
      >
        {Array.from({ length: numPages }, (_, index) => {
          return (
            <Page
              pageNumber={index + 1}
              key={`pdf_Page_${index}`}
              scale={1}
              renderTextLayer={false}
              renderAnnotationLayer={false}
              width={containerWidth}
            />
          );
        })}
      </Document>
    </div>
  );
};

export default PdfPreview;
