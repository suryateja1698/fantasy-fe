const fs = require('fs');
const page = fs.readFileSync('src/app/admin/page.tsx', 'utf-8');
// This is too complex to regex. I will just read the file and write the components manually via tools.
