const fs = require('fs');
const path = require('path');

console.log('🔧 MongoDB Setup Helper');
console.log('========================\n');

// Check if .env.local exists
const envPath = path.join(__dirname, '.env.local');
const envExists = fs.existsSync(envPath);

if (envExists) {
  console.log('✅ .env.local file already exists');
  const envContent = fs.readFileSync(envPath, 'utf8');
  console.log('Current content:');
  console.log(envContent);
} else {
  console.log('❌ .env.local file not found');
  console.log('\n📝 Please provide your MongoDB connection URL:');
  console.log('Examples:');
  console.log('  - Local MongoDB: mongodb://localhost:27017/room-booking-app');
  console.log('  - MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/room-booking-app');
  console.log('\nOnce you provide the URL, I will create the .env.local file for you.');
}

console.log('\n🚀 Next steps:');
console.log('1. Provide your MongoDB URL');
console.log('2. Run: npm run seed (to populate with sample data)');
console.log('3. Restart the dev server: npm run dev');
