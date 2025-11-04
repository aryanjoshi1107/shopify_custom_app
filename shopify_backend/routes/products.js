const express = require('express');
const router = express.Router();
const axios = require('axios');

require('dotenv').config();
router.get('/', async (req, res) => {
  try {
    const ACCESS_TOKEN = process.env.API_KEY;
    const SHOPIFY_STORE = process.env.SHOPIFY_STORE
    const url = `https://${SHOPIFY_STORE}.myshopify.com/admin/api/2023-10/graphql.json`;
    const query = `
  {
    products(first: 20) {
      edges {
        node {
          id
          title
          images(first: 1) {
          edges {
            node {
              src
              altText
            }
          }
        }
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
    const products = response.data.data.products.edges.map(edge => edge.node);
    res.json(products);
  } catch (err) {
    console.error('Error fetching products:', error.response?.data || error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;




































