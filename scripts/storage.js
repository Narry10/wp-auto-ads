
// Wrapper to save a key-value pair
async function saveKeyValue(key, value) {
  try {
    await chrome.storage.local.set({ [key]: value });
    console.log(`Saved ${key}`);
    return true;
  } catch (error) {
    console.error(`Error saving ${key}:`, error);
  }
}

// Wrapper to get the value for a key
async function getKeyValue(key) {
  try {
    const result = await chrome.storage.local.get([key]);
    return result[key]; // Returns undefined if key doesn't exist
  } catch (error) {
    console.error(`Error retrieving ${key}:`, error);
    throw null;
  }
}

// Wrapper to remove a key
async function removeKey(key) {
  try {
    await chrome.storage.local.remove([key]);
    console.log(`Removed ${key}`);
    return true;
  } catch (error) {
    console.error(`Error removing ${key}:`, error);
  }
}
