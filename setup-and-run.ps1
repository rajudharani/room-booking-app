Write-Host "🚀 Room Booking App - Setup Script" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Create .env.local
Write-Host "📝 Step 1: Creating .env.local file..." -ForegroundColor Yellow
node create-env.js
Write-Host "✅ Environment file created!" -ForegroundColor Green
Write-Host ""

# Step 2: Install dependencies
Write-Host "📦 Step 2: Installing dependencies..." -ForegroundColor Yellow
npm install
Write-Host "✅ Dependencies installed!" -ForegroundColor Green
Write-Host ""

# Step 3: Seed database
Write-Host "🌱 Step 3: Seeding database..." -ForegroundColor Yellow
npm run seed
Write-Host "✅ Database seeded!" -ForegroundColor Green
Write-Host ""

Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "🎉 Ready to start the server!" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next step: Run this command:" -ForegroundColor Yellow
Write-Host "    npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Then open: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
Write-Host "Default Login:" -ForegroundColor Yellow
Write-Host "    Email: admin@example.com" -ForegroundColor White
Write-Host "    Password: admin123" -ForegroundColor White
Write-Host ""

