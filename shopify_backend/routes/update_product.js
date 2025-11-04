require('dotenv').config();
const axios = require('axios');
const ACCESS_TOKEN = process.env.API_KEY;
const SHOPIFY_STORE = process.env.SHOPIFY_STORE

const mediaUrls = [
    "https://m.media-amazon.com/images/I/51UBHBoxoSL._SX679_.jpg",
    "https://m.media-amazon.com/images/I/51xmSM1EnRL._SX679_.jpg",
    "https://m.media-amazon.com/images/I/510xyDeAHzL._SX679_.jpg",
];

const productID = 14813609558381;
const globalProductID = `gid://shopify/Product/${productID}`;


const mediaInputs = mediaUrls.map((url, index) => ({
    originalSource: url,
    alt: `Product image ${index + 1}`,
    mediaContentType: "IMAGE"
}));

const query = `
mutation UpdateProductWithNewMedia($product: ProductUpdateInput!, $media: [CreateMediaInput!]) {
  productUpdate(product: $product, media: $media) {
    product {
      id
      media(first: 10) {
        nodes {
          alt
          mediaContentType
          preview {
            status
          }
        }
      }
    }
    userErrors {
      field
      message
    }
  }
}
`;

const variables = {
    product: {
        id: globalProductID
    },
    media: mediaInputs
};

const url = `https://${SHOPIFY_STORE}.myshopify.com/admin/api/2023-10/graphql.json`;
axios.post(url, { query, variables }, {
    headers: {
        'Content-Type': 'application/json',
        'X-Shopify-Access-Token': ACCESS_TOKEN
    }
})
    .then(response => {
        console.log(JSON.stringify(response.data, null, 2));
    })
    .catch(error => {
        console.error('Error adding products:', error.response?.data || error.message);
    });
