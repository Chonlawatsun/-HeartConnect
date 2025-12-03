// src/services/registrationApi.ts
import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export interface RegistrationPayload {
  activityId: string;
  note?: string;
}

export interface Registration {
  _id: string;
  activityId: string;
  fullName: string;
  email: string;
  phone: string;
  note: string;
  createdAt: string;
}

export const createRegistration = async (
  token: string,
  payload: RegistrationPayload,
) => {
  const res = await axios.post(
    `${API_BASE_URL}/registrations`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );
  return res.data;
};

export const getRegistrationsByActivity = async (activityId: string) => {
  const res = await axios.get<Registration[]>(
    `${API_BASE_URL}/registrations/activity/${activityId}`,
  );
  return res.data;
};
