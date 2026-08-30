import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import * as initialData from '../data/initialData.js';
import { Product } from '../models/Product.js';
import { Category } from '../models/Category.js';
import { Brand } from '../models/Brand.js';
import { Order } from '../models/Order.js';
import { User } from '../models/User.js';
import { Coupon } from '../models/Coupon.js';
import { Banner } from '../models/Banner.js';
import { Review } from '../models/Review.js';
import { Setting } from '../models/Setting.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure environment variables are loaded immediately before DB init
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Store database file outside src/ in backend/data/db.json so nodemon / file watchers never restart server on database write
const DATA_DIR = path.join(__dirname, '../../data');
const DB_FILE = path.join(DATA_DIR, 'db.json');
const LEGACY_DB_FILE = path.join(__dirname, '../data/db.json');

const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

class HybridDatabase {
  constructor() {
    this.isMongoConnected = false;
    this.mongoUri = process.env.MONGODB_URI;
    this.ensureDataDir();
    this.loadFromFile();
    this.initMongo();
  }

  ensureDataDir() {
    try {
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
    } catch (e) {
      console.warn('Could not create data dir:', e.message);
    }
  }

  async initMongo() {
    try {
      if (this.mongoUri) {
        await mongoose.connect(this.mongoUri, { serverSelectionTimeoutMS: 5000 });
        this.isMongoConnected = true;
        const maskedUri = this.mongoUri.replace(/:([^:@]+)@/, ':****@');
        console.log(`🍃 MongoDB Connected: ${maskedUri}`);
        await this.syncToMongo();
      } else {
        console.log(`📁 Persistent File DB Active: ${DB_FILE}`);
        console.log(`💡 MongoDB Status: No MONGODB_URI configured in .env - Using Local JSON DB`);
      }
    } catch (err) {
      this.isMongoConnected = false;
      console.log(`📁 Persistent File DB Active: ${DB_FILE}`);
      console.log(`💡 MongoDB Status: Atlas Disconnected (${err.message.slice(0, 60)}...) - Using Local JSON DB`);
    }
  }

  loadFromFile() {
    try {
      let targetFile = null;
      if (fs.existsSync(DB_FILE)) {
        targetFile = DB_FILE;
      } else if (fs.existsSync(LEGACY_DB_FILE)) {
        targetFile = LEGACY_DB_FILE;
      }

      if (targetFile) {
        const raw = fs.readFileSync(targetFile, 'utf8');
        const data = JSON.parse(raw);
        this.products = data.products || [];
        this.categories = data.categories || [];
        this.subcategories = data.subcategories || [];
        this.brands = data.brands || [];
        this.banners = data.banners || [];
        this.coupons = data.coupons || [];
        this.offers = data.offers || [];
        this.flashSale = data.flashSale || {};
        this.reviews = data.reviews || [];
        this.homepageSections = data.homepageSections || {};
        this.orders = data.orders || [];
        this.users = data.users || [];
        this.settings = data.settings || {};
        this.analytics = data.analytics || {};
        this.notifications = data.notifications || [];
        console.log(`📦 Loaded ${this.products.length} products from db.json`);
        
        // If loaded from legacy, save to new location outside src
        if (targetFile === LEGACY_DB_FILE) {
          this.save();
        }
        return;
      }
    } catch (err) {
      console.warn('⚠️ Could not load db.json, falling back to clean seed:', err.message);
    }

    this.products = [];
    this.categories = deepClone(initialData.CATEGORIES || []);
    this.subcategories = deepClone(initialData.SUBCATEGORIES || []);
    this.brands = deepClone(initialData.BRANDS || []);
    this.banners = deepClone(initialData.BANNERS || []);
    this.coupons = [];
    this.offers = [];
    this.flashSale = { products: [], active: false };
    this.reviews = [];
    this.homepageSections = deepClone(initialData.HOMEPAGE_SECTIONS || {});
    this.orders = [];
    this.users = deepClone(initialData.USERS || []);
    this.settings = deepClone(initialData.SETTINGS || {});
    this.analytics = { totalRevenue: 0, totalOrders: 0, totalCustomers: 0, averageOrderValue: 0 };
    this.notifications = [];
    this.save();
  }

  async syncToMongo() {
    if (!this.isMongoConnected) return;
    try {
      for (const p of this.products) {
        await Product.findOneAndUpdate({ _id: p._id }, p, { upsert: true, new: true });
      }
      for (const c of this.categories) {
        await Category.findOneAndUpdate({ _id: c._id }, c, { upsert: true });
      }
      for (const b of this.brands) {
        await Brand.findOneAndUpdate({ _id: b._id }, b, { upsert: true });
      }
      for (const o of this.orders) {
        await Order.findOneAndUpdate({ _id: o._id }, o, { upsert: true });
      }
      for (const u of this.users) {
        await User.findOneAndUpdate({ _id: u._id }, u, { upsert: true });
      }
    } catch (err) {
      console.warn('MongoDB sync warning:', err.message);
    }
  }

  save() {
    try {
      const data = {
        products: this.products,
        categories: this.categories,
        subcategories: this.subcategories,
        brands: this.brands,
        banners: this.banners,
        coupons: this.coupons,
        offers: this.offers,
        flashSale: this.flashSale,
        reviews: this.reviews,
        homepageSections: this.homepageSections,
        orders: this.orders,
        users: this.users,
        settings: this.settings,
        analytics: this.analytics,
        notifications: this.notifications,
        lastUpdated: new Date().toISOString(),
      };
      fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
      if (this.isMongoConnected) {
        this.syncToMongo().catch(() => {});
      }
      return true;
    } catch (err) {
      console.error('❌ Failed to save database to disk:', err.message);
      return false;
    }
  }

  reset() {
    this.products = deepClone(initialData.PRODUCTS || []);
    this.categories = deepClone(initialData.CATEGORIES || []);
    this.subcategories = deepClone(initialData.SUBCATEGORIES || []);
    this.brands = deepClone(initialData.BRANDS || []);
    this.banners = deepClone(initialData.BANNERS || []);
    this.coupons = deepClone(initialData.COUPONS || []);
    this.offers = deepClone(initialData.OFFERS || []);
    this.flashSale = deepClone(initialData.FLASH_SALE || {});
    this.reviews = deepClone(initialData.REVIEWS || []);
    this.homepageSections = deepClone(initialData.HOMEPAGE_SECTIONS || {});
    this.orders = deepClone(initialData.ORDERS || []);
    this.users = deepClone(initialData.USERS || []);
    this.settings = deepClone(initialData.SETTINGS || {});
    this.analytics = deepClone(initialData.ANALYTICS || {});
    this.save();
    return true;
  }
}

export const db = new HybridDatabase();
