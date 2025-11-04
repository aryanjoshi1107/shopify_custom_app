require('dotenv').config();
const axios = require('axios');


const ACCESS_TOKEN = process.env.API_KEY;
const SHOPIFY_STORE = process.env.SHOPIFY_STORE
const customerID = 23660009455981;

const query = `
  query {
    customer(id: "gid://shopify/Customer/${customerID}\") {
      id
      firstName
      lastName
      email
    }
  }
`;

const url = `https://${SHOPIFY_STORE}.myshopify.com/admin/api/2023-10/graphql.json`;
axios.post(url,{query : query},{
  headers: {
    'Content-Type': 'application/json',
    'X-Shopify-Access-Token': ACCESS_TOKEN
  }
})
.then(response => {
  console.log(response.data);
})
.catch(error => {
  console.error('Error fetching customers:', error.response?.data || error.message);
});
