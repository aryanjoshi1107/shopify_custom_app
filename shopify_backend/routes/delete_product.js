require('dotenv').config();
const axios = require('axios');
const ACCESS_TOKEN = process.env.API_KEY;
const SHOPIFY_STORE = process.env.SHOPIFY_STORE

const productID=14813474849133;
const query = `
mutation {
  productDelete(input: {
  id: \"gid://shopify/Product/${productID}"
  }) 
  { deletedProductId userErrors { field message } }
}
`;


const url = `https://${SHOPIFY_STORE}.myshopify.com/admin/api/2023-10/graphql.json`;
axios.post(url, { query }, {
    headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': ACCESS_TOKEN
    }
})
    .then(response => {
        console.log(JSON.stringify(response.data, null, 2));
    })
    .catch(error => {
        console.error('Error deleting products:', error.response?.data || error.message);
    });
