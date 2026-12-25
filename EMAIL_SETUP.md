# Contact form

The contact dialog posts JSON to `/.netlify/functions/send-email`. The function sends the message to the portfolio owner and sends a receipt to the visitor. The owner's email uses the visitor as the reply-to address.

## Environment

Keep the existing Netlify values if they are already configured. Both variables must be available to Functions in the production deploy context.

- `GMAIL_USER` holds the Gmail address that sends and receives the messages.
- `GMAIL_APP_PASSWORD` holds a Google app password for the sending account.

Keep credentials out of source control and browser code. Never prefix these variables with `VITE_`. Redeploy after changing the values in Netlify.

## Testing

Run `npm test` for validation and delivery tests using a mock mail transport. No email is sent by the tests.

For a local integration check, run `netlify dev` with the Netlify CLI from the repository root. Real Gmail credentials will cause form submissions to send real mail. A missing configuration returns HTTP 503. The direct email link remains available in the contact section.
