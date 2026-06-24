import app from './app.js';

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`\n==========================================`);
  console.log(`🚀 BACKPACK STORE BACKEND SERVER RUNNING`);
  console.log(`📶 PORT: ${PORT}`);
  console.log(`🔗 API ENDPOINT: http://localhost:${PORT}/api`);
  console.log(`📅 SERVER TIME: ${new Date().toLocaleString()}`);
  console.log(`==========================================\n`);
});
