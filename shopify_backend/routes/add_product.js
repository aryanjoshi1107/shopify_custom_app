const express = require('express');
const router = express.Router();
const axios = require('axios');

require('dotenv').config();

router.post('/add-product', async (req, res) => {
  const {file} = req.body;

  const buildProductOptions = (optionsArray) => {
    return optionsArray.map(({ name, values }) => {
      const valueList = values.map(v => `{ name: "${v}" }`).join(", ");
      return `{ name: "${name}", values: [${valueList}] }`;
    }).join(", ");
  };

  const query = `
    mutation {
      productCreate(
        product: {
          title: "${title}",
          descriptionHtml: "${descriptionHTML}",
          productOptions: [${buildProductOptions(options)}],
        }
      ) {
        product {
          id
          title
        }
        userErrors {
          field
          message
        }
      }
    }
  `;

  const url = `https://${process.env.SHOPIFY_STORE}.myshopify.com/admin/api/2023-10/graphql.json`;

  try {
    const response = await axios.post(url, { query }, {
      headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': process.env.API_KEY
      }
    });

    const result = response.data.data.productCreate;
    if (result.userErrors.length) {
      return res.status(400).json({ errors: result.userErrors });
    }
    
    res.json(result.product);
  } catch (error) {
    console.error('Error adding product:', error.response?.data || error.message);
    res.status(500).json({ error: error.message });
  }
});