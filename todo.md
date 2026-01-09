# Project TODO

## Database & Backend
- [x] Design payment records table schema (amount, payer info, payment method, timestamp, status)
- [x] Create tRPC procedures for payment creation and retrieval
- [x] Integrate PayPal API for payment processing
- [x] Integrate Alipay payment functionality
- [x] Add admin-only procedures for viewing payment history

## Frontend Features
- [x] Create payment page with amount input and payment method selector
- [x] Implement PayPal payment flow
- [x] Implement Alipay payment flow (QR code or redirect)
- [x] Create payment success/failure result pages
- [x] Build admin dashboard for payment history with filtering
- [x] Implement responsive design for mobile and desktop

## Testing & Deployment
- [x] Write vitest tests for payment procedures
- [ ] Test PayPal payment flow end-to-end
- [ ] Test Alipay payment flow end-to-end
- [ ] Deploy to GitHub repository
- [ ] Deploy to Vercel with environment variables configured
- [ ] Create checkpoint and deliver results
