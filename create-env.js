const fs = require('fs');

const envContent = ``;

try {
  fs.writeFileSync('.env.local', envContent);
  console.log('✅ .env.local file created successfully!');
  console.log('📋 Content:');
  console.log(envContent);
} catch (error) {
  console.error('❌ Error creating .env.local file:', error.message);
  console.log('\n📝 Please create the file manually with this content:');
  console.log('---');
  console.log(envContent);
  console.log('---');
}
