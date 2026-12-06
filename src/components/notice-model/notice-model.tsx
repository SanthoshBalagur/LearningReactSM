import { CommonError } from 'sc-nitro-icons';
import { Dialog } from 'sc-nitro-ui-web';
import {
  IDLE_TIMEOUT,
  NOTICE_MODEL,
  NOTICE_MODEL_KEY,
} from '../../assets/lang/en/json/constants.json';

type NoticeOverlayModel = {
  businessOtp: boolean;
  contactOtp: boolean;
  idle?: boolean;
};

interface NoticeModelProps {
  handlebuttonClick: (data: string) => void;
  modelName: NoticeOverlayModel;
  onLeaveApplication?: () => void;
}

const NoticeModel = ({ modelName, handlebuttonClick, onLeaveApplication }: NoticeModelProps) => {
  /*
   * Defines dialog action buttons and their click behavior.
   * Closes the notice dialog by updating the parent state key.
   */
  const actionsHandler = [
    ...(modelName.idle
      ? [
          {
            label: IDLE_TIMEOUT.BUTTONS[0],
            type: 'overlaySecondary' as const,
            onClick: async () => {
              if (onLeaveApplication) {
                onLeaveApplication();
              } else {
                window.location.assign(`${import.meta.env.VITE_SC_URL}`);
              }
            },
            buttonType: 'button' as const,
          },
        ]
      : []),
    {
      label: modelName.idle ? IDLE_TIMEOUT.BUTTONS[1] : NOTICE_MODEL.BUTTON_TEXT,
      type: 'overlayPrimary' as const,
      onClick: async () => {
        handlebuttonClick(NOTICE_MODEL_KEY);
      },
      buttonType: 'button' as const,
    },
  ];

  /**
   * Returns the title text for the notice dialog based on the model state.
   * @returns The title string.
   */
  const title = () => {
    if (modelName.idle) {
      return IDLE_TIMEOUT.HEADER_CONTENT;
    } else if (modelName.businessOtp) {
      return NOTICE_MODEL.TITLE;
    }
  };

  /**
   * Returns the description text for the notice dialog based on the model state.
   * @returns The description string.
   */
  const description = () => {
    if (modelName.idle) {
      return IDLE_TIMEOUT.BODY_CONTENT.join(' ');
    } else if (modelName.businessOtp) {
      return NOTICE_MODEL.DESCRIPTION;
    }
  };
  return (
    <div>
      <Dialog
        actions={actionsHandler}
        dialogClassName=""
        icon={<CommonError />}
        isOpen
        messageCodeText=""
        overlayClassName=""
        prefixClassName=""
        title={title()}
        content={description()}
      />
    </div>
  );
};

export default NoticeModel;
