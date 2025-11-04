const express = require('express');
const app = express();
const PORT = 5000;

app.use(express.json());

// Routes
app.use('/api/products', require('./routes/products'));
app.use('/api/orders', require('./routes/orders'));
// app.use('/api/customers', require('./routes/customers'));
app.use('/api/add_products', require('./routes/add_products'));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});