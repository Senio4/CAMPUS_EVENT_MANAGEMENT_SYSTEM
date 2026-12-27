const app = require('./app');
const PORT = Number.parseInt(process.env.PORT || '3000', 10) || 3000;

app.listen(PORT, () => {
  console.log(`CSPC Campus Event Management System running at http://localhost:${PORT}`);
});