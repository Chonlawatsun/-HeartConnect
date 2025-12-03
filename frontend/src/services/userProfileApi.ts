import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export interface UserProfile {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
}

export interface UserRegistration {
  _id: string;
  activityTitle: string;
  activityDate: string;
  activityLocation: string;
  status: string;
  registeredAt: string;
}

export const fetchMyProfile = async (token: string): Promise<UserProfile> => {
  const res = await axios.get(`${API_BASE_URL}/users/me`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const fetchMyRegistrations = async (
  token: string,
): Promise<UserRegistration[]> => {
  const res = await axios.get(`${API_BASE_URL}/users/me/registrations`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

export const updateMyProfile = async (
  token: string,
  payload: { fullName: string; email: string; phone: string },
): Promise<UserProfile> => {
  const res = await axios.put(`${API_BASE_URL}/users/me`, payload, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return res.data;
};

// ยกเลิกการสมัครกิจกรรมของตัวเอง
export const cancelMyRegistration = async (
  token: string,
  registrationId: string,
) => {
  const res = await axios.patch(
    `${API_BASE_URL}/registrations/${registrationId}/cancel`,
    null,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return res.data;
};
