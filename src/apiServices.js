import { apiGet, apiPostForm, apiPostJson, assetToFormFile } from './api';

/**
 * Create a Brand Product
 * @param {Object} data - { name, price, stock, category, description, images }
 */
export async function createBrandProduct(data) {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('price', String(data.price));
  formData.append('stock', String(data.stock));
  formData.append('category', data.category);
  formData.append('description', data.description || '');

  if (data.images && data.images.length > 0) {
    data.images.forEach((img, index) => {
      formData.append('images', assetToFormFile(img, `product_${index}.jpg`));
    });
  }

  return apiPostForm('/api/brands/products', formData);
}

/**
 * Create a Brand Sponsor
 * @param {Object} data - { title, type, targetAmount }
 */
export async function createBrandSponsor(data) {
  return apiPostJson('/api/brands/sponsors', data);
}

/**
 * Create a Brand Campaign
 * @param {Object} data - { title, type, discountValue, startDate, endDate }
 */
export async function createBrandCampaign(data) {
  return apiPostJson('/api/brands/campaigns', data);
}

/**
 * Register a Paw Parent
 * @param {Object} data - { name, email, password, confirmPassword, profilephoto }
 */
export async function registerPawParent(data) {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('email', data.email);
  formData.append('password', data.password);
  formData.append('confirmPassword', data.confirmPassword);
  
  if (data.profilephoto) {
    formData.append('profilephoto', assetToFormFile(data.profilephoto));
  }

  return apiPostForm('/api/paw-parents/register', formData);
}

/**
 * Register a Shelter
 * @param {Object} data - { representativeName, email, password, confirmPassword, shelterName, shelterLocation, shelterCapacity, verificationDoc }
 */
export async function registerShelter(data) {
  const formData = new FormData();
  formData.append('representativeName', data.representativeName);
  formData.append('email', data.email);
  formData.append('password', data.password);
  formData.append('confirmPassword', data.confirmPassword);
  formData.append('shelterName', data.shelterName);
  formData.append('shelterLocation', data.shelterLocation);
  formData.append('shelterCapacity', data.shelterCapacity);

  if (data.verificationDoc) {
    formData.append('verificationDoc', assetToFormFile(data.verificationDoc));
  }

  return apiPostForm('/api/shelters/register', formData);
}

/**
 * Register a Volunteer (requires admin approval)
 * @param {Object} data - { name, email, password, confirmPassword, aadhar, questionAnswer, aadharPhoto }
 */
export async function registerVolunteer(data) {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('email', data.email);
  formData.append('password', data.password);
  formData.append('confirmPassword', data.confirmPassword);
  formData.append('aadhar', data.aadhar);
  formData.append('questionAnswer', data.questionAnswer);

  if (data.aadharPhoto) {
    formData.append('aadharPhoto', assetToFormFile(data.aadharPhoto));
  }

  return apiPostForm('/api/volunteers/register', formData);
}

/**
 * Register a Brand (requires admin approval)
 * @param {Object} data - { representativeName, email, password, confirmPassword, brandName, website, questionAnswer, brandLogo }
 */
export async function registerBrand(data) {
  const formData = new FormData();
  formData.append('representativeName', data.representativeName);
  formData.append('email', data.email);
  formData.append('password', data.password);
  formData.append('confirmPassword', data.confirmPassword);
  formData.append('brandName', data.brandName);
  formData.append('website', data.website);
  formData.append('questionAnswer', data.questionAnswer);

  if (data.brandLogo) {
    formData.append('brandLogo', assetToFormFile(data.brandLogo));
  }

  return apiPostForm('/api/brands/register', formData);
}

/**
 * Create a report for a stray dog
 * @param {Object} data - { description, locationText, lat, lng, image }
 */
export async function createReport(data) {
  const formData = new FormData();
  formData.append('description', data.description);
  formData.append('locationText', data.locationText);
  formData.append('lat', data.lat || '');
  formData.append('lng', data.lng || '');

  if (data.image) {
    formData.append('image', assetToFormFile(data.image));
  }

  return apiPostForm('/api/reports', formData);
}

/**
 * Create a temporary care / adoption request
 * @param {Object} data - { name, breed, foods, vaccinations, allergies, availableFrom, availableTo, notes, image }
 */
export async function createTemporaryCare(data) {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('breed', data.breed);
  formData.append('foods', data.foods);
  formData.append('vaccinations', data.vaccinations);
  formData.append('allergies', data.allergies || '');
  formData.append('availableFrom', data.availableFrom);
  formData.append('availableTo', data.availableTo);
  formData.append('notes', data.notes || '');

  if (data.image) {
    formData.append('image', assetToFormFile(data.image));
  }

  return apiPostForm('/api/temporary-care', formData);
}

/**
 * Get reports created by the current user
 */
export async function getMyReports() {
  return apiGet('/api/reports/my');
}

/**
 * Get brand products for the current brand
 */
export async function getMyBrandProducts() {
  return apiGet('/api/brands/products/my');
}

/**
 * Get brand sponsors for the current brand
 */
export async function getMyBrandSponsors() {
  return apiGet('/api/brands/sponsors/my');
}

/**
 * Get brand campaigns for the current brand
 */
export async function getMyBrandCampaigns() {
  return apiGet('/api/brands/campaigns/my');
}

/**
 * Get all addresses for the current user
 */
export async function getAddresses() {
  return apiGet('/api/addresses');
}

/**
 * Add a new address
 * @param {Object} data - { type, street, city, state, zipCode, isDefault }
 */
export async function addAddressApi(data) {
  return apiPostJson('/api/addresses', data);
}

/**
 * Get all brand products for the shop
 */
export async function getAllBrandProducts() {
  return apiGet('/api/brands/products');
}

/**
 * Add a new pet to the shelter
 * @param {Object} data - { name, breed, age, gender, size, status, vaccinated, sterilized, description, shelterId, photo }
 */
export async function addPetApi(data) {
  const formData = new FormData();
  formData.append('name', data.name);
  formData.append('breed', data.breed || '');
  formData.append('age', data.age || '');
  formData.append('gender', data.gender);
  formData.append('size', data.size);
  formData.append('status', data.status);
  formData.append('vaccinated', String(data.vaccinated));
  formData.append('sterilized', String(data.sterilized));
  formData.append('description', data.description || '');
  formData.append('shelterId', data.shelterId);

  if (data.photo) {
    formData.append('photo', assetToFormFile(data.photo));
  }

  return apiPostForm('/api/pets', formData);
}

/**
 * Add a medical record for a pet
 * @param {Object} data - { pet, type, dueDate, status, description }
 */
export async function addMedicalRecordApi(data) {
  return apiPostJson('/api/medical', data);
}

/**
 * Get all medical records
 */
export async function fetchAllMedicalRecords() {
  const res = await apiGet('/api/medical');
  // Handle the format { success: true, count: 4, data: [...] }
  return res?.data || res || [];
}

/**
 * Create a rescue request
 * @param {Object} data - { location, description, severity, photos, reporterName, reporterPhone }
 */
export async function createRescueRequestApi(data) {
  const formData = new FormData();
  formData.append('location', data.location);
  formData.append('description', data.description || '');
  formData.append('severity', data.severity);
  
  if (data.reporterName) {
    formData.append('reporterName', data.reporterName);
  }
  if (data.reporterPhone) {
    formData.append('reporterPhone', data.reporterPhone);
  }

  if (data.photos && data.photos.length > 0) {
    data.photos.forEach((photo, index) => {
      formData.append('photos', assetToFormFile(photo, `rescue_photo_${index}.jpg`));
    });
  } else if (data.photo) {
    formData.append('photos', assetToFormFile(data.photo));
  }

  return apiPostForm('/api/rescues', formData);
}

/**
 * Get all rescues
 */
export async function getRescuesApi() {
  const res = await apiGet('/api/rescues');
  return res?.data || res || [];
}

/**
 * Get all adoptions
 */
export async function getAdoptionsApi() {
  const res = await apiGet('/api/adoptions');
  return res?.data || res || [];
}

/**
 * Get all pets
 */
export async function getPets() {
  const res = await apiGet('/api/pets');
  // Handle the format { success: true, count: 4, data: [...] }
  return res?.data || res || [];
}

/**
 * Get volunteer's assigned tasks
 */
export async function getMyTasksApi() {
  const res = await apiGet('/api/tasks/my');
  return res?.data || res || [];
}

export async function getLostFoundRequestsApi() {
  const res = await apiGet('/api/lost-found');
  return res?.data || res || [];
}

export async function createLostFoundRequestApi(data) {
  const formData = new FormData();
  formData.append('type', data.type);
  formData.append('petName', data.petName);
  formData.append('description', data.description);
  formData.append('location', data.location);
  if (data.photo) {
    const file = assetToFormFile(data.photo);
    if (file) {
      formData.append('photo', file);
    }
  }
  return apiPostForm('/api/lost-found', formData);
}

export async function getSponsorsApi() {
  const res = await apiGet('/api/sponsors');
  return res?.data || res || [];
}

export async function createSponsorRequestApi(data) {
  return apiPostJson('/api/sponsors', {
    amount: data.amount,
    message: data.message,
  });
}
