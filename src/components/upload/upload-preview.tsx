import { Drawer } from 'sc-nitro-ui-web';
import { useDispatch, useSelector } from 'react-redux';

import Pdfviewer from '../pdf-preview/pdf-preview';
import { manipulateState } from '../../store/file-slice';
import { UPLOAD } from '../../assets/lang/en/json/constants.json';
import type { StoreModel } from '../../model/common-model';

import './upload-preview.scss';

interface PreviewProps {
  file: string;
  name: string;
  type: string;
}

interface UploadPreviewProps {
  fieldName: string;
  handleClear?: () => void;
  /** When true, hides the Reset button and left cancel icon (used by document-upload stage). */
  hideCancelAndReset?: boolean;
}

/** Delay (ms) matching the drawer's close animation before follow-up actions run. */
const DRAWER_CLOSE_ANIMATION_MS = 200;

/**
 * Renders the uploaded file content: an image preview for image MIME types,
 * otherwise a PDF viewer.
 */
const Preview = ({ file, type, name }: PreviewProps) => {
  if (type.startsWith('image/')) {
    return <img alt={name} src={file} />;
  }
  return <Pdfviewer data={file} />;
};

/**
 * Drawer component that previews the uploaded file for a given field,
 * allowing the user to close the preview or reset (clear) the upload.
 */
const UploadPreview = ({
  fieldName = '',
  handleClear,
  hideCancelAndReset = false,
}: UploadPreviewProps) => {
  /** Redux dispatch used to toggle the upload state back to "success". */
  const dispatch = useDispatch();

  /**
   * Hook: useSelector
   * Reads the file, status, and base64 content for this field from the files slice.
   */
  const {
    file = '',
    status = UPLOAD.UPLOAD_STATUS.IDLE,
    base64File = '',
  } = useSelector((state: StoreModel) => state.files[fieldName] ?? {});

  /**
   * Closes the preview drawer, reverting the field status back to "success".
   */
  const handleClose = () => {
    dispatch(manipulateState({ fieldName, status: UPLOAD.UPLOAD_STATUS.SUCCESS }));
    window.setTimeout(() => {}, DRAWER_CLOSE_ANIMATION_MS);
  };

  /**
   * Clears the uploaded file (via the parent-provided handler) and closes the preview.
   */
  const handleReset = () => {
    handleClear?.();
    window.setTimeout(() => {}, DRAWER_CLOSE_ANIMATION_MS);
  };

  if (!fieldName || !file || status !== UPLOAD.UPLOAD_STATUS.PREVIEW) {
    return null;
  }

  return (
    <Drawer
      show={status === UPLOAD.UPLOAD_STATUS.PREVIEW}
      title={file?.name}
      {...(hideCancelAndReset
        ? { showLeftClose: false, confirmBtnLabel: UPLOAD.OK_LABEL, onConfirm: handleClose }
        : {
            customRightBtn: (
              <button type="button" className="imgPrevModel--header__right" onClick={handleReset}>
                Reset
              </button>
            ),
          })}
      customContent={
        <div className="imgPrevModel--body">
          {<Preview file={base64File} name={file.name} type={file.type} />}
        </div>
      }
      height={UPLOAD.PREVIEW_DRAWER_HEIGHT}
      appendToRoot={true}
      closeOnOverlayClick={true}
      onClose={handleClose}
    />
  );
};

export default UploadPreview;
