import { createElement } from 'react';
import Text from '../text/text';
import type { KeyWithAnyModel } from '../../model/common-model';
import Info from '../info/info';
import Search from '../search/search';
import EntityCard from '../entity-card/entity-card';
import RadioWithLabel from '../radio-with-label/radio-with-label';
import Selection from '../selection/selection';
import CheckboxSelection from '../checkbox-selection/checkbox-selection';
import Accordion from '../accordion/accordion';
import SliderComponent from '../slider/slider';
import DocumentUpload from '../document-upload/document-upload';
import AdditionalDocument from '../additional-document/additional-document';
import Upload from '../upload/upload';
import Display from '../display/display';
import ThankYou from '../thank-you/thank-you';
import Declaration from '../declaration/declaration';
import Tnc from '../tnc/tnc';
import ReviewCode from '../review-code/review-code';
import TncAcknowledgement from '../tnc-acknowledgement/tnc-acknowledgement';
import { GstAddressField } from '../gst-address/gst-address';
import DrawerText from '../drawer-text/drawer-text';
import CardHolderDetails from '../card-holder-details/CardHolderDetails';

const keysToComponentMap: KeyWithAnyModel = {
  Text: Text,
  Info: Info,
  Search: Search,
  EntityCard: EntityCard,
  RadioWithLabel: RadioWithLabel,
  Selection: Selection,
  CheckboxSelection: CheckboxSelection,
  SliderComponent: SliderComponent,
  DocumentUpload: DocumentUpload,
  AdditionalDocument: AdditionalDocument,
  Upload: Upload,
  Accordion: Accordion,
  Display: Display,
  ThankYou: ThankYou,
  Declaration: Declaration,
  ReviewCode: ReviewCode,
  Tnc: Tnc,
  TncAcknowledgement: TncAcknowledgement,
  GstAddress: GstAddressField,
  DrawerText: DrawerText,
  CardHolderDetails: CardHolderDetails,
};
const renderComponent = (
  currentSection: KeyWithAnyModel,
  handleCallback: (fieldProps: KeyWithAnyModel, value: string | number) => void,
  handleFieldDispatch: (fieldName: string, value: string | number) => void
) => {
  /*
   * Resolves component type from section metadata and renders dynamically.
   * Passes shared callbacks and section data as props to the resolved component.
   */
  const component = currentSection.componentType.replace(/\s/g, '');
  if (typeof keysToComponentMap[component] !== 'undefined') {
    return createElement(keysToComponentMap[component], {
      data: currentSection,
      key: currentSection.fieldName,
      handleCallback: handleCallback,
      handleFieldDispatch: handleFieldDispatch,
    });
  }
};

export default renderComponent;
