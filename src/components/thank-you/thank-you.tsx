import React from 'react';
import { useSelector } from 'react-redux';
import { Timeline, TimelineItem } from 'sc-nitro-ui-web';
import './thank-you.scss';
import { isSoleProprietorship } from '../../utils/isSoleProprietorship';
import { THANK_YOU } from '../../assets/lang/en/json/labelName.json';
import { STORE_KEY } from '../../assets/lang/en/json/constants.json';
import type { StoreModel } from '../../model/common-model';

const ThankYou: React.FC = () => {
  const stageSelector = useSelector((state: StoreModel) => state.stages.stages);
  const flowFieldSelector = useSelector((state: StoreModel) => state.stages.flow);
  const referenceId = useSelector((state: StoreModel) => state.stages.appRefNo);

  const soleProp = isSoleProprietorship(stageSelector);
  const isFirstDirectorFlow =
    flowFieldSelector === STORE_KEY.NEW || flowFieldSelector === STORE_KEY.RESUME;
  const showTimeline = isFirstDirectorFlow && !soleProp;

  return (
    <div>
      <div className="thank-you_container">
        {showTimeline && (
          <>
            <h3 className="thank-you_heading">{THANK_YOU.HEADING}</h3>
            <Timeline
              content={THANK_YOU.REVIEW_CONTENT}
              showDashedLine
              status="pending"
              title={THANK_YOU.REVIEW_TITLE}
            >
              <TimelineItem></TimelineItem>
            </Timeline>
            <Timeline
              content={THANK_YOU.PROCESSING_CONTENT}
              status="pending"
              title={THANK_YOU.PROCESSING_TITLE}
              className="timeline"
            ></Timeline>
          </>
        )}
        <div className="ref__id">
          {THANK_YOU.REF_ID}: {referenceId}
        </div>
      </div>
    </div>
  );
};

export default ThankYou;
