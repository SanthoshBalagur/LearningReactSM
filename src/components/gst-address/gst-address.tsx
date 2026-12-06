import { useDispatch, useSelector } from 'react-redux';
import type { KeyWithAnyModel, LovInputValModel, StoreModel } from '../../model/common-model';
import { stagesAction } from '../../store/stage-sclice';
import { lovAction } from '../../store/lov-slice';
import type { AppDispatch } from '../../store/store';
import { getGstAddressEntry } from './gst-address.utils';
import GstAddressForm from './gst-address-form';
import './gst-address.scss';

interface GstAddressProps {
	data: KeyWithAnyModel;
	handleCallback: (data: KeyWithAnyModel, value: string | number) => void;
	handleFieldDispatch: (fieldName: string, value: string | number) => void;
}

const emptyOptions: LovInputValModel[] = [];

export const GstAddressField = ({ data, handleCallback, handleFieldDispatch }: GstAddressProps) => {
	const dispatch = useDispatch<AppDispatch>();
	const options = useSelector((state: StoreModel) => state.lov.lov.gstAddress) || emptyOptions;
	const isFormActive = useSelector((state: StoreModel) => state.lov.gstAddressFormActive === true);
	const editItem = options.find((item: LovInputValModel) => item.collapse === true);
	const editingAddress = data.disabled ? undefined : getGstAddressEntry(editItem);
	const expanded = isFormActive && (!editItem || Boolean(editingAddress));

	const completeAddress = () => {
		dispatch(lovAction.setGstAddressFormActive(false));
	};

	const openAddress = () => {
		if (expanded || data.disabled) return;
		dispatch(stagesAction.clearFieldErrors(['gstAddress', data.fieldName]));
		dispatch(lovAction.setGstAddressFormActive(true));
		handleFieldDispatch('gstAddress', '');
		handleCallback({ ...data, fieldName: 'gstAddress'}, '');
		handleFieldDispatch(data.fieldName, '');
	};

	if (data.defaultVisibility === 'N') return null;

	return (
		<div className="gst-add-address">
			{expanded && (
				<GstAddressForm key={editingAddress?.codeValue ?? 'new'} data={data} activeAddress={editingAddress}
					handleCallback={handleCallback} handleFieldDispatch={handleFieldDispatch} onComplete={completeAddress} />
			)}
			{!editingAddress && (
			<button type="button" className="gst-add-address__button" onClick={openAddress} disabled={data.disabled === true}
				aria-expanded={expanded} aria-controls="gst-custom-address">
				<span aria-hidden="true">+</span>
				<span>Add Address <span className="gst-add-address__subtitle">(GST Registered Location)</span></span>
			</button>
			)}
		</div>
	);
};
