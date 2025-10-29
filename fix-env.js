const fs = require('fs');

// This helper creates a local env file with placeholders ONLY.
// Do NOT commit real secrets to git. Keep them in .env.local.

const envContent = `# Database
# Example: mongodb://localhost:27017/room-booking-app
# Example Atlas: mongodb+srv://username:password@cluster.mongodb.net/roomBookingDB
MONGODB_URI=

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=

# Stripe (optional - test keys only in local)
STRIPE_SECRET=
STRIPE_WEBHOOK_SECRET=`;

try {
  if (fs.existsSync('.env.local')) {
    console.log('ℹ️  .env.local already exists. Not overwriting.');
  } else {
    fs.writeFileSync('.env.local', envContent, { flag: 'wx' });
    console.log('✅ .env.local file created with placeholders. Fill your real values locally.');
  }
} catch (error) {
  console.error('❌ Error creating .env.local:', error.message);
}
