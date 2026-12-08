/* eslint-disable @typescript-eslint/no-explicit-any */

import {
    ROLES_CATALOG_DATA,
    ROLES_DATA,
    ROLES_END,
    ROLES_START,
    USERS_DATA,
    USERS_END,
    USERS_START
    }
from '../type'

interface Action {
  type: string;
  payload?: any;
  loading?: boolean;
}


type Dispatch = (action: Action) => any;

const API_BASE_URL = import.meta.env.VITE_API_URL

// One request in the usual thunk shape: START, fetch, check res.code, DATA or END
const request = async (
  dispatch: Dispatch,
  types: { start: string; data?: string; end: string },
  path: string,
  init: RequestInit
): Promise<any> => {
  try {
      dispatch({ type: types.start, loading: true });

      const response = await fetch(`${API_BASE_URL}${path}`, init);
      const res = await response.json();

      if (res.code === 200){
          if (types.data) dispatch({ type: types.data, payload: res, loading: false });
          else dispatch({ type: types.end, payload: [], loading: false });
          return { success: true, ...res };
      } else {
          dispatch({ type: types.end, payload: res.message, loading: false });
          return { success: false, ...res };
      }
  } catch (error: any) {
      dispatch({ type: types.end, payload: error.message, loading: false });
      return { success: false, message: error.message };
  }
};

const post = (body: any): RequestInit => ({
  method: "POST",
  headers: {
      'Content-Type': 'application/json',
  },
  body: JSON.stringify(body)
});

const USERS = { start: USERS_START, end: USERS_END };
const ROLES = { start: ROLES_START, end: ROLES_END };

export const getUsers = (params: any): any => (dispatch: Dispatch) =>
  request(dispatch, { ...USERS, data: USERS_DATA }, '/api/Users/GetAll', post(params));

export const addUser = (body: any): any => (dispatch: Dispatch) =>
  request(dispatch, USERS, '/api/Users/Add', post(body));

export const updateUser = (body: any): any => (dispatch: Dispatch) =>
  request(dispatch, USERS, '/api/Users/Update', post(body));

export const getRoles = (): any => (dispatch: Dispatch) =>
  request(dispatch, { ...ROLES, data: ROLES_DATA }, '/api/Roles/GetAll', { method: "GET" });

export const getPermissionCatalog = (): any => (dispatch: Dispatch) =>
  request(dispatch, { ...ROLES, data: ROLES_CATALOG_DATA }, '/api/Roles/PermissionCatalog', { method: "GET" });

export const addRole = (body: any): any => (dispatch: Dispatch) =>
  request(dispatch, ROLES, '/api/Roles/Add', post(body));

export const updateRole = (body: any): any => (dispatch: Dispatch) =>
  request(dispatch, ROLES, '/api/Roles/Update', post(body));

export const deleteRole = (id: number): any => (dispatch: Dispatch) =>
  request(dispatch, ROLES, '/api/Roles/Delete', post({ id }));
