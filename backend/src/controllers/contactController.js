const {
  getAllContacts,
  getContactById,
  addContact,
  updateContact,
  deleteContact,
  bulkUpdateStatus,
  bulkAddTags,
  bulkInsertFromRows,
} = require("../models/contactModel");
// Removed debug console.log

const getContacts = async (req, res, next) => {
  try {
    const search = req.query.search || "";
    const status = req.query.status || "";
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const contacts = await getAllContacts(search, status, page, limit);

    res.status(200).json({
      success: true,
      data: contacts,
    });
  } catch (error) {
    next(error);
  }
};

const getContact = async (req, res, next) => {
  try {
    const contact = await getContactById(req.params.id);

    if (!contact) {
      return res.status(404).json({
        success: false,
        message: "Contact not found",
      });
    }

    res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

const createContact = async (req, res, next) => {
  try {
    const { name, phone, email, status } = req.body;
    const store_id = req.user?.store_id;
    if (!store_id) {
      return res.status(400).json({ success: false, message: 'Store ID missing in token' });
    }
    if (!name || !phone) {
      return res.status(400).json({ success: false, message: "Name and phone are required" });
    }
    const contact = await addContact(
      store_id,
      name,
      phone,
      email,
      status
    );

    res.status(201).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

const editContact = async (req, res, next) => {
  try {
    const { name, phone, email, status } = req.body;

    if (!name || !phone) {
      return res.status(400).json({ success: false, message: "Name and phone are required" });
    }

    const contact = await updateContact(
      req.params.id,
      name,
      phone,
      email,
      status
    );

    res.status(200).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    next(error);
  }
};

const removeContact = async (req, res, next) => {
  try {
    const contact = await getContactById(req.params.id);
    if (!contact) {
      return res.status(404).json({ success: false, message: "Contact not found" });
    }

    await deleteContact(req.params.id);

    res.status(200).json({
      success: true,
      message: "Contact deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// ----- Additional imports for new features -----
const csv = require('csv-parser');
const fs = require('fs');
const path = require('path');

// ----- Bulk status update -----
const bulkStatusUpdate = async (req, res, next) => {
  try {
    const { ids, status } = req.body;
    if (!Array.isArray(ids) || ids.length === 0 || typeof status !== 'string') {
      return res.status(400).json({ success: false, message: 'Invalid payload – require `ids` array and `status` string' });
    }
    // Removed debug console.log
    const updatedCount = await bulkUpdateStatus(ids, status);
    res.status(200).json({ success: true, updated: updatedCount });
  } catch (error) {
    next(error);
  }
};

// ----- Bulk tag update -----
const bulkTagUpdate = async (req, res, next) => {
  try {
    const { ids, tags } = req.body;
    if (!Array.isArray(ids) || ids.length === 0 || !Array.isArray(tags) || tags.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid payload – require `ids` array and `tags` array' });
    }
    const addedCount = await bulkAddTags(ids, tags);
    res.status(200).json({ success: true, tagsAdded: addedCount });
  } catch (error) {
    next(error);
  }
};

const importContacts = async (req, res, next) => {
  console.log('🔍 importContacts invoked');
  console.log('🚀 req.file:', req.file);

  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'CSV file missing' });
    }
    const store_id = req.user?.store_id;
    if (!store_id) {
      return res.status(400).json({ success: false, message: 'Store ID missing in token' });
    }

    const validRows = [];
    await new Promise((resolve, reject) => {
      fs.createReadStream(req.file.path)
        .pipe(csv())
        .on('data', (row) => {
          const name = row.name || row.Name;
          const phone = row.phone || row.Phone;
          if (name && phone) {
            validRows.push({
              store_id,
              name,
              phone,
              email: row.email || row.Email || null,
              status: row.status || row.Status || null,
            });
          }
        })
        .on('end', resolve)
        .on('error', reject);
    });

    const imported = await bulkInsertFromRows(validRows);
    fs.unlink(req.file.path, () => {});

    res.status(200).json({ success: true, importedCount: imported });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getContacts,
  getContact,
  createContact,
  editContact,
  removeContact,
  bulkStatusUpdate,
  bulkTagUpdate,
  importContacts,
};