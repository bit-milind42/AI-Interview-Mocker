# VERCEL DEPLOYMENT ENVIRONMENT VARIABLES GUIDE

## Required Environment Variables for Vercel Deployment

Add these environment variables in your Vercel project settings:
**Settings → Environment Variables**

### 1. Database Configuration
```
DATABASE_URL=postgresql://neondb_owner:npg_7MkfliECpI0L@ep-broad-sky-a8h77oz9-pooler.eastus2.azure.neon.tech/Ai-interview-Mocker?sslmode=require&channel_binding=require
```

### 2. Clerk Authentication
Get these values from your [Clerk Dashboard](https://dashboard.clerk.com):
```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
CLERK_SECRET_KEY=sk_test_your_secret_key_here
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
```

### 3. Google Gemini AI
Get your API key from [Google AI Studio](https://makersuite.google.com/app/apikey):
```
GEMINI_API_KEY=AIzaSy_your_gemini_api_key_here
```

### 4. Razorpay Payment Gateway
Get these from your [Razorpay Dashboard](https://dashboard.razorpay.com):
```
RAZORPAY_KEY_ID=rzp_test_your_key_id_here
RAZORPAY_KEY_SECRET=your_secret_key_here
RAZORPAY_WEBHOOK_SECRET=your_webhook_secret_here
```

### 5. App Configuration
Replace with your actual Vercel domain:
```
NEXT_PUBLIC_APP_URL=https://your-app-name.vercel.app
```

## Post-Deployment Steps

### 1. Update Clerk Settings
- Go to [Clerk Dashboard](https://dashboard.clerk.com)
- Navigate to your project
- Update **Authorized Domains** to include your Vercel domain
- Update **Redirect URLs** to match your production domain

### 2. Test Your Deployment
- Visit your deployed app
- Test user authentication
- Test interview creation
- Test payment flow (if applicable)

### 3. Verify Database Connection
- Check that interviews can be created
- Verify user data is being saved properly

## Common Issues and Solutions

### Build Errors
- ✅ **Fixed**: `react-webcam` dependency added
- ✅ **Fixed**: Clerk auth import paths updated
- ✅ **Fixed**: useSearchParams wrapped in Suspense

### Authentication Issues
- Ensure all Clerk environment variables are set correctly
- Verify Clerk authorized domains include your Vercel domain

### Database Issues
- Ensure DATABASE_URL is correctly set
- Verify your Neon database allows external connections

### Payment Issues
- Ensure Razorpay keys are for the correct environment (test/live)
- Verify webhook endpoints are configured correctly

## Environment Variables Checklist
- [ ] DATABASE_URL
- [ ] NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY
- [ ] CLERK_SECRET_KEY
- [ ] NEXT_PUBLIC_CLERK_SIGN_IN_URL
- [ ] NEXT_PUBLIC_CLERK_SIGN_UP_URL
- [ ] NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL
- [ ] NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL
- [ ] GEMINI_API_KEY
- [ ] RAZORPAY_KEY_ID
- [ ] RAZORPAY_KEY_SECRET
- [ ] RAZORPAY_WEBHOOK_SECRET
- [ ] NEXT_PUBLIC_APP_URL

## Deployment Status
✅ Build fixes applied
✅ Dependencies resolved
✅ Ready for Vercel deployment
