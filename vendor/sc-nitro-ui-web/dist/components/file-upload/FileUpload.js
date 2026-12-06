import { jsxs, Fragment, jsx } from 'react/jsx-runtime';
import classNames from 'classnames';
import { forwardRef, useRef, useState, useCallback } from 'react';
import l from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/media/Camera.mjs';
import k from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/system-devices/Check.mjs';
import m from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/object-charts/Eye.mjs';
import h from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/office-editing/Trash.mjs';
import k$1 from '../../vendor/sc-nitro-icons/dist/generated/icons/single-color-icons/math-finance/X.mjs';
import { generateAnalyticsDataId } from '../../utils/generateAnalyticsDataId.js';
import { FILE_UPLOAD_DEFAULTS } from './FileUpload.defaults.js';
import styles from './FileUpload.module.scss.js';

const FileUpload = forwardRef(
  ({
    className,
    accept = FILE_UPLOAD_DEFAULTS.accept,
    maxSize = FILE_UPLOAD_DEFAULTS.maxSize,
    isDisabled = FILE_UPLOAD_DEFAULTS.isDisabled,
    file = null,
    status,
    subtitle,
    defaultSubtitle,
    onFileSelect,
    onUploadCancel,
    onFileClear,
    onFilePreview,
    onValidate,
    onValidateError,
    uploadZoneContent,
    uploadIcon,
    "aria-label": ariaLabel,
    "data-testid": dataTestId,
    "data-analytics-id": dataAnalyticsId,
    ...rest
  }, ref) => {
    const fileInputRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const validateFile = useCallback(
      (fileToValidate) => {
        if (onValidate) {
          const customError = onValidate(fileToValidate);
          if (customError) return customError;
        }
        if (fileToValidate.size > maxSize) {
          const maxSizeMB = (maxSize / (1024 * 1024)).toFixed(1);
          return `File size exceeds ${maxSizeMB} MB limit`;
        }
        const acceptedTypes = accept.split(",").map((t) => t.trim());
        if (acceptedTypes.includes("*/*") || acceptedTypes.includes("*")) {
          return null;
        }
        const fileExtension = `.${fileToValidate.name.split(".").pop()?.toLowerCase()}`;
        const isAccepted = acceptedTypes.some((type) => {
          if (type.startsWith(".")) {
            return type.toLowerCase() === fileExtension;
          }
          if (type.endsWith("/*")) {
            const typePrefix = type.split("/")[0];
            return fileToValidate.type.startsWith(typePrefix + "/");
          }
          return fileToValidate.type === type;
        });
        if (!isAccepted) {
          return `Incompatible file format, please try again with ${acceptedTypes.join(", ")}.`;
        }
        return null;
      },
      [accept, maxSize, onValidate]
    );
    const handleFileSelection = useCallback(
      (selectedFile) => {
        const error = validateFile(selectedFile);
        if (error) {
          onValidateError?.(error);
          return;
        }
        if (onFileSelect) {
          onFileSelect(selectedFile);
        }
      },
      [validateFile, onFileSelect, onValidateError]
    );
    const handleClick = useCallback(() => {
      if (!isDisabled && !file) {
        fileInputRef.current?.click();
      }
    }, [isDisabled, file]);
    const handleInputChange = useCallback(
      (event) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
          handleFileSelection(selectedFile);
        }
        event.target.value = "";
      },
      [handleFileSelection]
    );
    const handleDragOver = useCallback((event) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDragging(true);
    }, []);
    const handleDragLeave = useCallback((event) => {
      event.preventDefault();
      event.stopPropagation();
      setIsDragging(false);
    }, []);
    const handleDrop = useCallback(
      (event) => {
        event.preventDefault();
        event.stopPropagation();
        setIsDragging(false);
        if (!isDisabled && !file) {
          const droppedFile = event.dataTransfer.files[0];
          if (droppedFile) {
            handleFileSelection(droppedFile);
          }
        }
      },
      [isDisabled, file, handleFileSelection]
    );
    const renderFileIcon = () => {
      if (status === "uploading") {
        return /* @__PURE__ */ jsx("div", { className: styles.loadingIcon, role: "status", "aria-label": "Uploading" });
      }
      if (status === "success") {
        return /* @__PURE__ */ jsx(k, { className: styles.checkIcon });
      }
      if (status === "error") {
        return /* @__PURE__ */ jsx(k$1, { className: styles.errorIcon });
      }
      return null;
    };
    const renderFileActions = () => {
      if (status === "uploading" && onUploadCancel) {
        return /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: styles.actionButton,
            onClick: onUploadCancel,
            disabled: isDisabled,
            "aria-label": "Cancel upload",
            children: /* @__PURE__ */ jsx(k$1, { className: styles.actionIcon })
          }
        );
      }
      if (status === "success" && onFilePreview) {
        return /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: styles.actionButton,
            onClick: onFilePreview,
            disabled: isDisabled,
            "aria-label": "Preview file",
            children: /* @__PURE__ */ jsx(m, { className: styles.actionIcon })
          }
        );
      }
      if (status === "error" && onFileClear) {
        return /* @__PURE__ */ jsx(
          "button",
          {
            type: "button",
            className: styles.actionButton,
            onClick: onFileClear,
            disabled: isDisabled,
            "aria-label": "Clear file",
            children: /* @__PURE__ */ jsx(h, { className: styles.actionIcon })
          }
        );
      }
      return null;
    };
    const renderFileItem = () => {
      if (!file) return null;
      return /* @__PURE__ */ jsxs("div", { className: styles.fileItem, children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            className: classNames(styles.fileItemIcon, {
              [styles.fileItemIconUploading]: status === "uploading",
              [styles.fileItemIconSuccess]: status === "success",
              [styles.fileItemIconError]: status === "error"
            }),
            children: renderFileIcon()
          }
        ),
        /* @__PURE__ */ jsxs("div", { className: styles.fileItemInfo, children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              className: classNames(styles.primaryText, {
                [styles.primaryTextMuted]: status === "uploading" || status === "error"
              }),
              children: file.name
            }
          ),
          /* @__PURE__ */ jsx(
            "div",
            {
              className: classNames(styles.fileItemMeta, {
                [styles.error]: status === "error"
              }),
              children: subtitle
            }
          )
        ] }),
        /* @__PURE__ */ jsx("div", { className: styles.fileItemActions, children: renderFileActions() })
      ] });
    };
    const idleTabIndex = isDisabled ? -1 : 0;
    const tabIndex = file ? void 0 : idleTabIndex;
    return /* @__PURE__ */ jsxs(
      "div",
      {
        ref,
        className: classNames(styles.fileUpload, className, {
          [styles.idle]: !file,
          [styles.disabled]: isDisabled,
          [styles.dragging]: isDragging && !file
        }),
        "data-testid": dataTestId,
        "data-analytics-id": dataAnalyticsId ?? `file-upload_${generateAnalyticsDataId(ariaLabel ?? "file-upload")}`,
        "aria-label": ariaLabel,
        onDragOver: file ? void 0 : handleDragOver,
        onDragLeave: file ? void 0 : handleDragLeave,
        onDrop: file ? void 0 : handleDrop,
        onClick: file ? void 0 : handleClick,
        role: file ? void 0 : "button",
        tabIndex,
        "aria-disabled": isDisabled,
        onKeyDown: file ? void 0 : (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            handleClick();
          }
        },
        ...rest,
        children: [
          file && renderFileItem(),
          !file && /* @__PURE__ */ jsxs(Fragment, { children: [
            /* @__PURE__ */ jsxs("div", { className: styles.uploadZone, children: [
              /* @__PURE__ */ jsx("div", { className: styles.uploadIcon, children: uploadIcon ?? /* @__PURE__ */ jsx(l, {}) }),
              /* @__PURE__ */ jsxs("div", { className: styles.uploadTextGroup, children: [
                /* @__PURE__ */ jsx("div", { className: styles.primaryText, children: uploadZoneContent }),
                defaultSubtitle && /* @__PURE__ */ jsx("div", { className: styles.secondaryText, children: defaultSubtitle })
              ] })
            ] }),
            /* @__PURE__ */ jsx(
              "input",
              {
                ref: fileInputRef,
                type: "file",
                accept,
                onChange: handleInputChange,
                disabled: isDisabled,
                className: styles.hiddenInput,
                "aria-hidden": "true"
              }
            )
          ] })
        ]
      }
    );
  }
);
FileUpload.displayName = "FileUpload";

export { FileUpload as default };
