const express = require('express');
const router = express.Router();
const axios = require('axios');

require('dotenv').config();
router.get('/', async (req, res) => {
  try {
    const ACCESS_TOKEN = process.env.API_KEY;
    const SHOPIFY_STORE = process.env.SHOPIFY_STORE;
    const url = `https://${SHOPIFY_STORE}.myshopify.com/admin/api/2023-10/graphql.json`;
    const query = `
  query {
    orders(first: 10) {
      edges {
        node {
          id
          name
          createdAt
        }
      }
    }
  }
`;

 const response = await axios.post(url, { query }, {
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': ACCESS_TOKEN
      }
    })
    const orders = response.data.data.orders.edges.map(edge => edge.node);
    res.json(orders);
  } catch (err) {
    console.error('Error fetching products:', error.response?.data || error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
