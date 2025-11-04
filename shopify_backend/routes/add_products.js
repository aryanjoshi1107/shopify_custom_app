
const express = require('express');        
const router = express.Router();
const axios = require('axios');             
const multer = require('multer');          
const upload = multer({ dest: 'uploads/' }); 
const XLSX = require('xlsx');         
const fs = require('fs');          
require('dotenv').config();          

router.post('/', upload.single('file'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'No file uploaded' });
  const filePath = req.file.path;
  const workbook = XLSX.readFile(filePath);
  const sheetName = workbook.SheetNames[0];
  const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);

  const url = `https://${process.env.SHOPIFY_STORE}.myshopify.com/admin/api/2023-10/graphql.json`;
  const headers = {
    'Content-Type': 'application/json',
    'X-Shopify-Access-Token': process.env.API_KEY
  };

  const buildProductOptions = (optionsArray) => {
    return optionsArray.map(({ name, values }) => {
      const valueList = values.map(v => `{ name: "${v}" }`).join(", ");
      return `{ name: "${name}", values: [${valueList}] }`;
    }).join(", ");
  };

  const buildVariants = (variantsArray) => {
    return variantsArray.map(({ price, sku, options }) => {
      const optionList = options.map(opt => `"${opt}"`).join(", ");
      return `{ price: "${price}", sku: "${sku}", options: [${optionList}] }`;
    }).join(", ");
  };

  const buildImages = (imageUrls) => {
    return imageUrls.map(url => `{ src: "${url}" }`).join(", ");
  };

  const results = [];

  for (const row of sheetData) {
    const { title, descriptionHTML, optionsRaw, variantsRaw, imageUrlsRaw } = row;

    let options = [], variants = [], imageUrls = [];
    try {
      options = JSON.parse(optionsRaw); // array of { name, values }
      variants = JSON.parse(variantsRaw); // array of { price, sku, options }
      imageUrls = JSON.parse(imageUrlsRaw); // array of image URLs
    } catch (err) {
      results.push({ title, error: 'Invalid JSON format in one of the fields' });
      continue;
    }
    console.log(title);
    
    const query = `
      mutation {
        productCreate(
          product: {
            title: "${title}",
            descriptionHtml: "${descriptionHTML}",
            productOptions: [${buildProductOptions(options)}]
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

    try {
      const response = await axios.post(url, { query }, { headers });
      console.log('Shopify response:', JSON.stringify(response.data, null, 2));
      const result = response.data.data.productCreate;

      if (result.userErrors.length) {
        results.push({ title, errors: result.userErrors });
      } else {
        results.push({ title, id: result.product.id });
      }
    } catch (error) {
      results.push({ title, error: error.response?.data || error.message });
    }
  }

  fs.unlinkSync(filePath);
  res.json({ results });
});

module.exports = router;