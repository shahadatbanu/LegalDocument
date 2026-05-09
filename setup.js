#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Create necessary directories
const dirs = [
  'public/uploads',
  'public/uploads/documents',
  'public/uploads/avatars',
  'lib/models',
  'lib/services',
  'lib/middleware',
  'app/api/auth',
  'app/api/documents',
  'app/api/bookings',
  'app/api/lawyers',
  'app/api/templates',
  'app/components/ui',
  'app/dashboard',
  'app/admin',
  'app/lawyer',
];

dirs.forEach(dir => {
  const fullPath = path.join(__dirname, dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`✓ Created directory: ${dir}`);
  }
});

console.log('✓ Setup complete! Run "npm install" to install dependencies.');
