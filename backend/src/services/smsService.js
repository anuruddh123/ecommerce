/**
 * MSG91 SMS & Mobile OTP Service for ShopVista
 *
 * Configurable via environment variables:
 * - MSG91_AUTH_KEY: Your MSG91 authentication key
 * - MSG91_TEMPLATE_ID: Your DLT approved OTP template ID
 * - MSG91_SENDER_ID: Sender ID (e.g., SHPVST)
 */

export const formatIndianPhoneNumber = (phone) => {
  if (!phone) return '';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 12 && digits.startsWith('91')) return digits;
  return digits;
};

export const sendMobileOtp = async (phone, otp, purpose = 'verification') => {
  try {
    const formattedPhone = formatIndianPhoneNumber(phone);
    const authKey = process.env.MSG91_AUTH_KEY;
    const templateId = process.env.MSG91_TEMPLATE_ID;
    const senderId = process.env.MSG91_SENDER_ID || 'SHPVST';

    // If MSG91 credentials are provided, send live SMS via MSG91 API
    if (authKey && authKey.trim() !== '' && authKey !== 'your_msg91_auth_key_here') {
      try {
        const url = `https://control.msg91.com/api/v5/otp?template_id=${encodeURIComponent(templateId || '')}&mobile=${encodeURIComponent(formattedPhone)}&authkey=${encodeURIComponent(authKey)}&otp=${encodeURIComponent(otp)}`;
        
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'authkey': authKey,
          },
          body: JSON.stringify({
            template_id: templateId,
            mobile: formattedPhone,
            otp: otp,
            purpose: purpose,
          }),
        });

        const data = await response.json();
        console.log(`[MSG91 SMS API] Response for ${formattedPhone}:`, data);
        return { success: true, message: 'OTP sent successfully to mobile number', mode: 'msg91', data };
      } catch (apiErr) {
        console.warn(`[MSG91 API Warning] Could not dispatch SMS via MSG91 (${apiErr.message}). Fallback to dev log.`);
      }
    }

    // Development / Simulation Fallback
    console.log(`\n======================================================`);
    console.log(`📱 [MSG91 MOBILE SMS OTP SIMULATION]`);
    console.log(`To Mobile: +${formattedPhone}`);
    console.log(`Purpose  : ${purpose.toUpperCase()}`);
    console.log(`Your OTP : [ ${otp} ]`);
    console.log(`Validity : 10 Minutes`);
    console.log(`Note     : Add MSG91_AUTH_KEY & MSG91_TEMPLATE_ID to .env for live SMS`);
    console.log(`======================================================\n`);

    return {
      success: true,
      message: `OTP sent to mobile +${formattedPhone.slice(0, 4)}****${formattedPhone.slice(-3)}`,
      simulated: true,
      previewOtp: otp,
    };
  } catch (error) {
    console.error('[SMS Service Error]', error);
    return { success: false, message: error.message };
  }
};

