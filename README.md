# PayPal Payment System

A dual-channel payment system supporting both PayPal and Alipay, built with React, Express, tRPC, and MySQL.

## Features

- **Dual Payment Methods**: Accept payments through PayPal or Alipay
- **Custom Amount Input**: Users can specify any payment amount
- **Payment Records**: All transactions are stored in the database
- **Admin Dashboard**: View and manage all payment records with filtering
- **Responsive Design**: Works seamlessly on mobile and desktop devices
- **Real-time Status**: Track payment status (pending, completed, failed, cancelled)

## Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, shadcn/ui
- **Backend**: Express 4, tRPC 11
- **Database**: MySQL with Drizzle ORM
- **Authentication**: Manus OAuth
- **Payment Integration**: PayPal MCP, Alipay (placeholder)

## Getting Started

### Prerequisites

- Node.js 22+
- MySQL database
- PayPal business account

### Installation

1. Clone the repository:
```bash
git clone https://github.com/Johniscoming-1/paypal-payment-system.git
cd paypal-payment-system
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
```bash
# Copy .env.example to .env and fill in your values
DATABASE_URL=your_mysql_connection_string
PAYPAL_BUSINESS_EMAIL=your_paypal_email
PAYPAL_BUSINESS_NAME=your_business_name
JWT_SECRET=your_jwt_secret
# ... other required variables
```

4. Push database schema:
```bash
pnpm db:push
```

5. Start development server:
```bash
pnpm dev
```

The application will be available at `http://localhost:3000`

## Project Structure

```
├── client/               # Frontend React application
│   ├── src/
│   │   ├── pages/       # Page components (Payment, Admin)
│   │   ├── components/  # Reusable UI components
│   │   └── lib/         # tRPC client setup
├── server/              # Backend Express + tRPC
│   ├── routers.ts       # tRPC route definitions
│   ├── db.ts            # Database query helpers
│   └── paypal.ts        # PayPal integration
├── drizzle/             # Database schema and migrations
│   └── schema.ts        # Table definitions
└── shared/              # Shared types and constants
```

## Usage

### Making a Payment

1. Navigate to the home page
2. Enter the payment amount in USD
3. Fill in your name (optional) and email
4. Select payment method (PayPal or Alipay)
5. Click "Continue to PayPal/Alipay" to complete the transaction

### Admin Dashboard

1. Log in with admin credentials
2. Navigate to `/admin`
3. View all payment records with filtering options
4. Monitor payment statistics and status

## API Routes

All API routes are under `/api/trpc`:

- `payment.create` - Create a new payment
- `payment.getById` - Get payment details by ID
- `payment.list` - List all payments (admin only)
- `payment.updateStatus` - Update payment status (admin only)

## Testing

Run the test suite:
```bash
pnpm test
```

## Deployment

### Manus Platform (Recommended)

1. Save a checkpoint in the Manus UI
2. Click "Publish" in the management interface
3. Configure custom domain if needed

### Vercel

1. Connect your GitHub repository to Vercel
2. Configure environment variables in Vercel dashboard
3. Deploy

## Environment Variables

Required environment variables:

- `DATABASE_URL` - MySQL connection string
- `PAYPAL_BUSINESS_EMAIL` - PayPal business account email
- `PAYPAL_BUSINESS_NAME` - Business name for invoices
- `JWT_SECRET` - Secret for session signing
- `OAUTH_SERVER_URL` - OAuth server URL
- `VITE_APP_ID` - Application ID

## License

MIT

## Support

For issues and questions, please open an issue on GitHub.
