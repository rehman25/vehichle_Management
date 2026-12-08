/* eslint-disable @typescript-eslint/no-explicit-any */

import {
    AUTH_DATA,
    AUTH_END,
    AUTH_SETUP_STATUS_DATA,
    AUTH_START
    }
from '../type'
import { saveSession } from '../../../auth/session'

interface Action {
  type: string;
  payload?: any;
  loading?: boolean;
}


type Dispatch = (action: Action) => any;

const API_BASE_URL = import.meta.env.VITE_API_URL

const postJson = (path: string, body?: any) =>
  fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      headers: {
          'Content-Type': 'application/json',
      },
      body: body === undefined ? undefined : JSON.stringify(body)
  });

// Login, first-admin setup and refresh all answer with a session; keep it for the fetch wrapper
const sessionThunk = (path: string, body?: any): any => async (dispatch: Dispatch): Promise<any> =>{
  try {
      dispatch({ type: AUTH_START, loading: true });

      const response = await postJson(path, body);
      const res = await response.json();

      if (res.code === 200 && res.data?.token){
          saveSession(res.data);
          dispatch({ type: AUTH_DATA, payload: res, loading: false });
          return { success: true, ...res };
      } else {
          dispatch({ type: AUTH_END, payload: res.message, loading: false });
          return { success: false, ...res };
      }
  } catch (error: any) {
      dispatch({ type: AUTH_END, payload: error.message, loading: false });
      return { success: false, message: error.message };
  }
};

export const login = (credentials: any): any => sessionThunk('/api/auth/login', credentials);

export const setupAdmin = (body: any): any => sessionThunk('/api/auth/setup', body);

// Re-issues the token with the role's current permissions
export const refreshSession = (): any => sessionThunk('/api/auth/refresh');

export const getSetupStatus = (): any => async (dispatch: Dispatch): Promise<any> =>{
  try {
      const response = await fetch(`${API_BASE_URL}/api/auth/setup-status`, {
          method: "GET",
      });
      const res = await response.json();

      if (res.code === 200){
          dispatch({ type: AUTH_SETUP_STATUS_DATA, payload: res });
          return { success: true, ...res };
      } else {
          dispatch({ type: AUTH_END, payload: res.message, loading: false });
          return { success: false, ...res };
      }
  } catch (error: any) {
      dispatch({ type: AUTH_END, payload: error.message, loading: false });
      return { success: false, message: error.message };
  }
};

export const changePassword = (body: any): any => async (dispatch: Dispatch): Promise<any> =>{
  try {
      dispatch({ type: AUTH_START, loading: true });

      const response = await postJson('/api/auth/change-password', body);
      const res = await response.json();

      dispatch({ type: AUTH_END, payload: res.code === 200 ? [] : res.message, loading: false });
      return { success: res.code === 200, ...res };
  } catch (error: any) {
      dispatch({ type: AUTH_END, payload: error.message, loading: false });
      return { success: false, message: error.message };
  }
};
