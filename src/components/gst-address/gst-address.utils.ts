import type { LovInputValModel } from '../../model/common-model';

export interface GstAddressEntry {
	codeValue: string;
	location: string;
	gstNumber: string;
	addressValues: string;
}

export const getGstAddressEntry = (option?: LovInputValModel): GstAddressEntry | undefined => {
	if (option?.editMode !== true) return undefined;
	const savedEntry = (option as LovInputValModel & { addedGstAddress?: GstAddressEntry }).addedGstAddress;
	if (savedEntry) return savedEntry;
	try {
		const savedLocation = JSON.parse(option.codeValue)?.gstLocations?.[0];
		if (!savedLocation) return undefined;
		return {
			codeValue: option.codeValue,
			location: savedLocation.state ?? '',
			gstNumber: savedLocation.gstNumber ?? '',
			addressValues: JSON.stringify({
				street: savedLocation.address ?? '', city: '', state: '', zip: '', country: 'India',
			}),
		};
	} catch {
		return undefined;
	}
};