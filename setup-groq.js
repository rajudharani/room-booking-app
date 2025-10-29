const fs = require('fs');
const path = require('path');

const envPath = path.join(__dirname, '.env.local');

// Read existing .env.local or create content
let envContent = '';
if (fs.existsSync(envPath)) {
  envContent = fs.readFileSync(envPath, 'utf8');
}

// Get API key from environment variable (NOT hardcoded)
const apiKey = process.env.GROQ_API_KEY || 'your_groq_api_key_here';

// Check if GROQ_API_KEY already exists
if (envContent.includes('GROQ_API_KEY=')) {
  envContent = envContent.replace(/GROQ_API_KEY=.*/g, `GROQ_API_KEY=${apiKey}`);
  console.log('✓ Updated existing GROQ_API_KEY');
} else {
  envContent += `\n\n# Groq AI Assistant\nGROQ_API_KEY=${apiKey}`;
  console.log('✓ Added GROQ_API_KEY');
}

// Write back to file
fs.writeFileSync(envPath, envContent);
console.log('✓ Groq API key configured successfully!');
console.log('✓ Restart your development server for changes to take effect.');
