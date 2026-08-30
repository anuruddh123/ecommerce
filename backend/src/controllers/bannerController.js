import { db } from '../config/db.js';

export const getBannersAndHomepage = (req, res) => {
  try {
    res.status(200).json({
      success: true,
      banners: db.banners,
      homepageSections: db.homepageSections,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createBanner = (req, res) => {
  try {
    const newBanner = { ...req.body, _id: `ban${Date.now()}` };
    db.banners.push(newBanner);
    db.save();
    res.status(201).json({ success: true, message: 'Banner created', data: newBanner });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateBanner = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.banners.findIndex(b => b._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Banner not found' });
    db.banners[index] = { ...db.banners[index], ...req.body };
    db.save();
    res.status(200).json({ success: true, message: 'Banner updated', data: db.banners[index] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteBanner = (req, res) => {
  try {
    const { id } = req.params;
    const index = db.banners.findIndex(b => b._id === id);
    if (index === -1) return res.status(404).json({ success: false, message: 'Banner not found' });
    db.banners.splice(index, 1);
    db.save();
    res.status(200).json({ success: true, message: 'Banner deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateHomepageSection = (req, res) => {
  try {
    const { sectionKey } = req.params;
    if (db.homepageSections[sectionKey]) {
      db.homepageSections[sectionKey] = { ...db.homepageSections[sectionKey], ...req.body };
    } else {
      db.homepageSections[sectionKey] = req.body;
    }
    db.save();
    res.status(200).json({
      success: true,
      message: `Homepage section ${sectionKey} updated`,
      data: db.homepageSections[sectionKey],
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
