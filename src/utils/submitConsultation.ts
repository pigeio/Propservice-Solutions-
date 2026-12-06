import { COMPANY_INFO } from '../data/propServiceData';

export interface ConsultationPayload {
  source: 'Booking Modal' | 'Contact Form';
  name: string;
  phone: string;
  email?: string;
  serviceName: string;
  zoneName: string;
  locality?: string;
  timeSlot?: string;
  notes?: string;
}

/**
 * Dispatches a consultation booking or contact inquiry to Zoho Mail via FormSubmit.co.
 */
export async function submitConsultation(payload: ConsultationPayload): Promise<void> {
  const endpoint = `https://formsubmit.co/ajax/${encodeURIComponent(COMPANY_INFO.email)}`;

  const body: Record<string, string> = {
    _subject: `New Consultation: ${payload.serviceName} - ${payload.name}`,
    _template: 'table',
    _captcha: 'false',
    Source: payload.source,
    Name: payload.name,
    Phone: payload.phone,
    Service: payload.serviceName,
    Zone: payload.zoneName,
  };

  if (payload.email?.trim()) {
    body.Email = payload.email.trim();
  }
  if (payload.locality?.trim()) {
    body.Locality = payload.locality.trim();
  }
  if (payload.timeSlot?.trim()) {
    body['Preferred Time Slot'] = payload.timeSlot.trim();
  }
  if (payload.notes?.trim()) {
    body.Notes = payload.notes.trim();
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    throw new Error(`Submission failed with status ${response.status}`);
  }

  const result = await response.json();
  if (result.success === 'false' || result.success === false) {
    throw new Error(result.message || 'Submission was rejected by FormSubmit.');
  }
}
