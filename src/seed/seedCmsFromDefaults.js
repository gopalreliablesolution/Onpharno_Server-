import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import Page from '../models/Page.js';
import Section from '../models/Section.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDataDir = path.resolve(__dirname, '../../../Onpharno_Client/src/data');

const readJson = (name) => JSON.parse(fs.readFileSync(path.join(clientDataDir, name), 'utf8'));

const upsertPageIfMissing = async (key, title, slug) => {
  let page = await Page.findOne({ key });
  if (!page) {
    page = await Page.create({ key, title, slug, active: true });
    console.log(`Created Page: ${key}`);
  }
  return page;
};

const upsertSectionIfMissing = async (pageId, pageKey, key, title, content, order = 0) => {
  const existing = await Section.findOne({ key });
  if (existing) {
    console.log(`Section already in DB (kept): ${key}`);
    return false;
  }
  await Section.create({
    pageId,
    pageKey,
    key,
    type: 'cms_blocks',
    title,
    subtitle: '',
    content,
    order,
    visible: true,
  });
  console.log(`Seeded Section into DB: ${key}`);
  return true;
};

const run = async () => {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is required');
  }
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  const utilityDefaults = readJson('utilityPageDefaults.json');
  const productDefaults = readJson('productPageDefaults.json');
  const productLabelsDefaults = readJson('productLabelsDefaults.json');

  // 1. Utility page + 4 utility sections
  const utilPage = await upsertPageIfMissing('utility', 'Utility Pages', '/utility');
  const utilMap = [
    ['util_not_found', '404 Page Not Found', utilityDefaults.not_found, 1],
    ['util_thank_you', 'Thank You', utilityDefaults.thank_you, 2],
    ['util_privacy_policy', 'Privacy Policy', utilityDefaults.privacy_policy, 3],
    ['util_terms', 'Terms of Service', utilityDefaults.terms, 4],
  ];
  for (const [key, title, content, order] of utilMap) {
    await upsertSectionIfMissing(utilPage._id, 'utility', key, title, content, order);
  }

  // 2. Products page + 6 product pages + prod_detail_labels
  const prodPage = await upsertPageIfMissing('products', 'Products Catalog', '/products');
  const prodMap = [
    ['prod_liquid_filled', 'Liquid-Filled Hard Capsules', productDefaults.liquid_filled, 1],
    ['prod_beverages', 'Beverages Manufacturing', productDefaults.beverages, 2],
    ['prod_by_health_category', 'By Health Category', productDefaults.by_health_category, 3],
    ['prod_by_dosage_form', 'By Dosage Form', productDefaults.by_dosage_form, 4],
    ['prod_capsule_in_capsule', 'Capsule-in-Capsule', productDefaults.capsule_in_capsule, 5],
    ['prod_pellets_in_capsule', 'Pellets-in-Capsule', productDefaults.pellets_in_capsule, 6],
    ['prod_detail_labels', 'Product Detail & Catalog Labels', productLabelsDefaults, 7],
  ];
  for (const [key, title, content, order] of prodMap) {
    await upsertSectionIfMissing(prodPage._id, 'products', key, title, content, order);
  }

  await mongoose.disconnect();
  console.log('Done seeding CMS defaults to MongoDB.');
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
