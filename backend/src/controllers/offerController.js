import { db } from '../config/db.js';

export const getOffers = (req, res) => {
  try {
    res.status(200).json({ success: true, offers: db.offers, flashSale: db.flashSale });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createOffer = (req, res) => {
  try {
    const newOffer = { ...req.body, _id: `off${Date.now()}` };
    db.offers.push(newOffer);
    db.save();
    res.status(201).json({ success: true, message: 'Offer created', data: newOffer });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateOffer = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.offers.findIndex(o => o._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Offer not found' });
    db.offers[index] = { ...db.offers[index], ...req.body };
    db.save();
    res.status(200).json({ success: true, message: 'Offer updated', data: db.offers[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteOffer = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.offers.findIndex(o => o._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Offer not found' });
    db.offers.splice(index, 1);
    db.save();
    res.status(200).json({ success: true, message: 'Offer deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateFlashSale = (req, res) => {
  try {
    db.flashSale = { ...db.flashSale, ...req.body };
    db.save();
    res.status(200).json({ success: true, message: 'Flash sale updated', data: db.flashSale });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
