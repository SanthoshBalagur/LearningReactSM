import { Drawer } from 'sc-nitro-ui-web';
import { Question } from 'sc-nitro-icons';
import './info-drawer.scss';
import INFO_TOOLTIPS from '../../assets/lang/en/json/info-tooltips.json';
import { INFO_DRAWER } from '../../assets/lang/en/json/constants.json';
import { FIELD_NAME } from '../../assets/lang/en/json/fieldName.json';

interface InfoTooltipContent {
  header_content: string;
  subheader_content?: string;
  body_content?: string[];
  body_subcontent?: string;
}

interface InfoDrawerProps {
  fieldName: string;
  show: boolean;
  onClose: () => void;
}

const InfoDrawer = ({ fieldName, show, onClose }: InfoDrawerProps) => {
  /**
   * Looks up the tooltip content for the given field name.
   * @returns The tooltip content, or undefined if none is configured.
   */
  const content = (INFO_TOOLTIPS as Record<string, InfoTooltipContent>)[fieldName];

  if (!content) {
    return null;
  }

  const isSignatoryField = fieldName === 'approveSignatureContent';
  const isSimpleTooltipField =
    fieldName === FIELD_NAME.SANCTIONS ||
    fieldName === FIELD_NAME.PEP ||
    fieldName === FIELD_NAME.REFERRED_BY_CSP ||
    fieldName === FIELD_NAME.GREEN_CARD_HOLDER;

  const hasBodyList = Array.isArray(content.body_content) && content.body_content.length > 0;

  return (
    <Drawer
      show={show}
      customContent={
        <div className={`info-drawer${isSignatoryField ? ' info-drawer--signatory' : ''}`}>
          {isSignatoryField && (
            <>
              <Question className="info-drawer__tooltip-icon" aria-hidden="true" />
              <div className="info-drawer__title" role="heading" aria-level={2}>
                {INFO_TOOLTIPS.approveSignatureContent.header_content}
              </div>
              <div>{INFO_TOOLTIPS.approveSignatureContent.subheader_content}</div>
              <div className="info-drawer__subtitle" role="heading" aria-level={3}>
                {INFO_TOOLTIPS.approveSignatureContent.bodyheader}
              </div>
              <div>
                <span className="info-drawer__label">
                  {INFO_TOOLTIPS.approveSignatureContent.bodyheader1}
                </span>
                {INFO_TOOLTIPS.approveSignatureContent.admin_content}
              </div>
              <div>
                <span className="info-drawer__label">
                  {INFO_TOOLTIPS.approveSignatureContent.bodyheader2}
                </span>
                {INFO_TOOLTIPS.approveSignatureContent.viewer_content}
              </div>
              <div>
                <span className="info-drawer__label">
                  {INFO_TOOLTIPS.approveSignatureContent.bodyheader3}
                </span>
                {INFO_TOOLTIPS.approveSignatureContent.operator_content}
              </div>
              <div>
                <span className="info-drawer__label">
                  {INFO_TOOLTIPS.approveSignatureContent.bodyheader4}
                </span>
                {INFO_TOOLTIPS.approveSignatureContent.authoriser_content}
              </div>
              <div>{INFO_TOOLTIPS.approveSignatureContent.authoriser_content_sub}</div>
            </>
          )}

          {isSimpleTooltipField && (
            <>
              <Question className="info-drawer__tooltip-icon" aria-hidden="true" />
              <div className="info-drawer__title">{content.header_content}</div>
              {content.subheader_content && (
                <div className="info-drawer__subheader">{content.subheader_content}</div>
              )}
              {hasBodyList && (
                <div className="info-drawer__list">
                  {content.body_content?.map((item, index) => (
                    <p key={`${fieldName}-${index}`}>{item}</p>
                  ))}
                </div>
              )}
              {content.body_subcontent && (
                <div className="info-drawer__note">{content.body_subcontent}</div>
              )}
            </>
          )}
        </div>
      }
      confirmBtnLabel={INFO_DRAWER.BUTTON_TEXT}
      onConfirm={onClose}
      onClose={onClose}
    />
  );
};

export default InfoDrawer;
