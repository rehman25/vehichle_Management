/* eslint-disable @typescript-eslint/no-explicit-any */

import {
    DASHBOARD_SUMMARY_DATA,
    DASHBOARD_SUMMARY_END,
    DASHBOARD_SUMMARY_START
    }
from '../type'

interface Action {
  type: string;
  payload?: any;
  loading?: boolean;
}


type Dispatch = (action: Action) => any;

const API_BASE_URL = import.meta.env.VITE_API_URL

export const getDashboardSummary = (): any => async (dispatch: Dispatch): Promise<any> =>{
  try {
      dispatch({ type: DASHBOARD_SUMMARY_START, loading: true });

      const response = await fetch(`${API_BASE_URL}/api/Dashboard/Summary`, {
          method: "GET",
          headers: {
              'Content-Type': 'application/json',
          },
      });
      const res = await response.json();

      if (res.code === 200){

          dispatch({ type: DASHBOARD_SUMMARY_DATA, payload: res, loading: false });
          return { success: true, ...res };
      } else {
          dispatch({ type: DASHBOARD_SUMMARY_END, payload: res.message, loading: false });
          return { success: false, ...res };
      }
  } catch (error: any) {
      dispatch({ type: DASHBOARD_SUMMARY_END, payload: error.message, loading: false });
      return { success: false, message: error.message };
  }
};
