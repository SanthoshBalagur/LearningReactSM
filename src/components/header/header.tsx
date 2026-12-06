import { Label, SimpleNote } from 'sc-nitro-ui-web';
import type { StoreModel } from '../../model/common-model';
import { useSelector } from 'react-redux';
import { useState } from 'react';

import './header.scss';

import HeaderLabel from '../../assets/lang/en/json/header-title.ts';
import { STAGES } from '../../assets/lang/en/json/constants.json';
import { DOCUMENT_UPLOAD } from '../../assets/lang/en/json/labelName.json';
import INFO_TOOLTIPS from '../../assets/lang/en/json/info-tooltips.json';
import InfoDrawer from '../info-drawer/info-drawer';

const Header = () => {
  const [showSignatoryInfo, setShowSignatoryInfo] = useState(false);
  const currentStages = useSelector(
    (state: StoreModel) => state.stages.currentStage
  ) as keyof typeof HeaderLabel;

  const stageLabel = HeaderLabel[currentStages];
  const signatoryLabel = INFO_TOOLTIPS.approveSignatureContent.header_content;
  const mandateSubtitle = HeaderLabel[STAGES.MANDATE].subTitle.split(signatoryLabel);
  return (
    <>
      {stageLabel && (
        <div className="headers">
          {stageLabel.title && (
            <div>
              <Label variant="title">{stageLabel.title}</Label>
            </div>
          )}

          {currentStages === STAGES.DOCUMENT_UPLOAD && (
            <div className="headers__note">
              <SimpleNote width={467}>{DOCUMENT_UPLOAD.NOTE}</SimpleNote>
            </div>
          )}

          {stageLabel.subTitle && (
            <div>
              <Label variant="subText">
                {currentStages === STAGES.MANDATE ? (
                  <>
                    {mandateSubtitle[0]}
                    <button
                      type="button"
                      className="headers__signatory-link"
                      aria-haspopup="dialog"
                      onClick={() => setShowSignatoryInfo(true)}
                    >
                      {signatoryLabel}
                    </button>
                    {mandateSubtitle[1]}
                  </>
                ) : (
                  stageLabel.subTitle
                )}
              </Label>
            </div>
          )}
        </div>
      )}
      {currentStages === STAGES.MANDATE && showSignatoryInfo && (
        <InfoDrawer
          fieldName="approveSignatureContent"
          show={showSignatoryInfo}
          onClose={() => setShowSignatoryInfo(false)}
        />
      )}
    </>
  );
};

export default Header;
