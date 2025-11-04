require('dotenv').config();
const axios = require('axios');

const ACCESS_TOKEN = process.env.API_KEY;
const SHOPIFY_STORE = process.env.SHOPIFY_STORE

const url = `https://${SHOPIFY_STORE}.myshopify.com/admin/api/2023-10/graphql.json`;
const query = `query
{
codeDiscountNodes(first: 10)
    { edges { 
  node { 
  id codeDiscount
            { __typename ... on DiscountCodeBasic
                { title summary codes(first: 10)
                    { nodes { code id } }
                }
            }
        }
    }
    }
}`


axios.post(url, { query: query }, {
    headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': ACCESS_TOKEN
    }
})
    .then(response => {

        const codeDiscountNodes = response.data.data.codeDiscountNodes;
        codeDiscountNodes.edges.forEach(edge => {
            const discount = edge.node.codeDiscount;
            if (discount.__typename === 'DiscountCodeBasic') {
                console.log(discount.title);
            }
        });

    })
    .catch(error => {
        console.error('Error fetching discount codes:', error.response?.data || error.message);
    });