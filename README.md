# isoassistant-website

Marketing website for ISO Assistant.

The application source code is maintained in a private repository.

## Contact form

The contact and demo request forms submit through Resend. Demo requests at `/request-demo`
require a name and email address; company and areas of interest are optional. They arrive
in the same inbox with an `ISO Assistant demo request` subject and the visitor's reply address.

Set these environment variables before using it:

- `RESEND_API_KEY`
- `CONTACT_FORM_FROM`
- `CONTACT_FORM_TO` (optional, defaults to `info@isoassistant.com`)

## Measuring trials and demos

The marketing site sends these events to Google Analytics when the visitor has accepted analytics cookies.

| Event | What it measures | Useful breakdown |
| --- | --- | --- |
| `trial_cta_click` | A visitor follows a trial link to the signup app | `page_path`, `cta_location` |
| `demo_cta_click` | A visitor follows a link to the demo form | `page_path`, `cta_location` |
| `lead_form_start` | The first edit to a demo or enquiry form | `lead_source` |
| `generate_lead` | The server confirmed a successful request | `lead_source` |

For demo conversions, filter `generate_lead` to `lead_source = demo_request_form`. General enquiries use `contact_form`. The form events exclude names, email addresses, company names and message text.

For trial conversions, use completed account creation in the separate signup app at `app.isoassistant.com`. A `trial_cta_click` measures the handoff only.

Compare the share of visitors who complete each goal before and after release over equal periods. Break the results down by landing page, device and traffic source. Use the click and form-start events to locate drop-off. Keep the consent basis consistent across the comparison.
