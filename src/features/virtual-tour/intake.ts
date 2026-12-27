export type InquiryIntent = 'buy' | 'sell' | 'invest' | 'valuation' | 'partner'

const mapping = {
  buy: { request: 'buyer_lead', interest: 'property_purchase', route: 'buyers', lead: 'buyer_intake' },
  sell: { request: 'seller_lead', interest: 'property_sale', route: 'leads', lead: 'seller_intake' },
  invest: { request: 'buyer_lead', interest: 'property_purchase', route: 'buyers', lead: 'investment_intake' },
  valuation: { request: 'seller_valuation_request', interest: 'property_valuation', route: 'valuations', lead: 'valuation_intake' },
} as const

export type InquiryInput = {
  intent: InquiryIntent
  name: string
  email: string
  phone?: string
  message: string
  zone?: string
  consent: boolean
  language: string
  stop: string
  view: string
  token: string
  orgId: string
  idempotencyKey: string
  pageUrl: string
}

export function buildInquiryPayload(input: InquiryInput) {
  const common = {
    full_name: input.name.trim(),
    email: input.email.trim(),
    source_system: 'cta_web',
    source_channel: 'website',
    source_detail: `private-estates-virtual-tour:${input.stop}:${input.view}`,
    privacy_accepted: input.consent,
    gdpr_consent: input.consent,
    captcha_provider: 'turnstile',
    captcha_token: input.token,
  }
  if (input.intent === 'partner') {
    return {
      ...common,
      product: 'synergi',
      source: 'private_estates_web',
      external_id: input.idempotencyKey,
      service_category: input.zone?.trim() || 'real_estate',
      service_summary: input.message.trim(),
      submission_language: input.language,
    }
  }
  const route = mapping[input.intent]
  return {
    ...common,
    schema_version: 'anclora-intake-v1',
    intake_domain: 'commercial_lead',
    request_type: route.request,
    target_product: null,
    service_interest: route.interest,
    routing_target_domain: route.route,
    idempotency_key: input.idempotencyKey,
    external_id: input.idempotencyKey,
    org_id: input.orgId,
    source: 'private_estates_web',
    lead_type: route.lead,
    language: input.language,
    submission_language: input.language,
    name: input.name.trim(),
    phone: input.phone?.trim() || undefined,
    message: input.message.trim(),
    ...(input.intent === 'buy' ? { target_zone: input.zone?.trim() || undefined } : {}),
    ...(input.intent === 'sell' ? { zone: input.zone?.trim() || undefined } : {}),
    ...(input.intent === 'valuation' ? { valuation_address: input.zone?.trim() || undefined } : {}),
    page_url: input.pageUrl,
    submitted_at: new Date().toISOString(),
  }
}
