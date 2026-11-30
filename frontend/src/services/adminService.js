import axios from "axios";

const API_URL = "http://localhost:5000/api/admin";

// Get authentication token
const getAuthConfig = () => {
  const token = localStorage.getItem("artspace_token");

  return {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };
};

// Get dashboard summary
const getAdminSummary = async () => {
  const response = await axios.get(
    `${API_URL}/summary`,
    getAuthConfig()
  );

  return response.data;
};

// Get all users
const getAllUsers = async (filters = {}) => {
  const response = await axios.get(
    `${API_URL}/users`,
    {
      ...getAuthConfig(),
      params: filters,
    }
  );

  return response.data;
};

// Activate or deactivate user
const updateUserStatus = async (userId, isActive) => {
  const response = await axios.patch(
    `${API_URL}/users/${userId}/status`,
    { isActive },
    getAuthConfig()
  );

  return response.data;
};

// Get all artworks
const getAllArtworks = async (filters = {}) => {
  const response = await axios.get(
    `${API_URL}/artworks`,
    {
      ...getAuthConfig(),
      params: filters,
    }
  );

  return response.data;
};

// Approve or reject artwork
const updateArtworkModeration = async (
  artworkId,
  moderationStatus
) => {
  const response = await axios.patch(
    `${API_URL}/artworks/${artworkId}/moderation`,
    { moderationStatus },
    getAuthConfig()
  );

  return response.data;
};

const adminService = {
  getAdminSummary,
  getAllUsers,
  updateUserStatus,
  getAllArtworks,
  updateArtworkModeration,
};

export default adminService;