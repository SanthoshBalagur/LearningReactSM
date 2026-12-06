import { getUrl } from './common';
import { STORE_KEY } from '../assets/lang/en/json/constants.json';
import { encrypt } from './e2e';

export const encryptOtp = (
  otpUserInput: string,
  base64Challenge: string,
  exponent: string,
  modulus: string
) => {
  let encryptedOtp = otpUserInput + '_-_' + base64Challenge;
  encryptedOtp = encrypt(exponent, modulus, '', encryptedOtp);
  return encryptedOtp;
};

export const otpPayload = (otpUserInput: string) => {
  const getStoredOTP = getUrl.getStages();

  const verifyOTPPayloadRequest =
    getStoredOTP?.stages?.[STORE_KEY.APPLICANTS][STORE_KEY.CONTACT][STORE_KEY.RESPONSE];
  const encryptedOtp = encryptOtp(
    otpUserInput,
    verifyOTPPayloadRequest['base64Challenge'],
    verifyOTPPayloadRequest['exponent'],
    verifyOTPPayloadRequest['modulus']
  );
  const verifyOTPPayloadReq = {
    applicantNo: verifyOTPPayloadRequest['activeApplicantNo'],
    otpSn: verifyOTPPayloadRequest['otpSn'],
    'enc-Otp': encryptedOtp,
    userId: verifyOTPPayloadRequest['userId'],
  };
  return verifyOTPPayloadReq;
};
