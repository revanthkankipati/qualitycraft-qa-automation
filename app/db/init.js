const { initializeDatabase } = require('./database');

console.log('Initializing QualityCraft database...');
initializeDatabase()
  .then(() => {
    console.log('Database initialization complete.');
    process.exit(0);
  })
  .catch(err => {
    console.error('Database initialization failed:', err);
    process.exit(1);
  });