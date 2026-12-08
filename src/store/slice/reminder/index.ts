/* eslint-disable @typescript-eslint/no-explicit-any */

import {
    REMINDER_DUE_DATA,
    REMINDER_DUE_END,
    REMINDER_DUE_START,
    REMINDER_MARK_SENT_DATA
    }
from '../type'

interface Action {
  type: string;
  payload?: any;
  loading?: boolean;
}


type Dispatch = (action: Action) => any;

const API_BASE_URL = import.meta.env.VITE_API_URL

export const getDueReminders = (params: any): any => async (dispatch: Dispatch): Promise<any> =>{
  try {
      dispatch({ type: REMINDER_DUE_START, loading: true });

      const query = new URLSearchParams({
          PageNumber: String(params.pageNumber ?? 1),
          PageSize: String(params.pageSize ?? 10),
          MinDays: String(params.minDays ?? 30),
          MaxDays: String(params.maxDays ?? 60),
          Status: params.status ?? "pending",
          SearchText: params.searchText ?? "",
      });

      // No Content-Type here: FastEndpoints would then try to read a JSON body from the GET
      const response = await fetch(`${API_BASE_URL}/api/Reminders/Due?${query}`, {
          method: "GET",
      });
      const res = await response.json();

      if (res.code === 200){

          dispatch({ type: REMINDER_DUE_DATA, payload: res, loading: false });
          return { success: true, ...res };
      } else {
          dispatch({ type: REMINDER_DUE_END, payload: res.message, loading: false });
          return { success: false, ...res };
      }
  } catch (error: any) {
      dispatch({ type: REMINDER_DUE_END, payload: error.message, loading: false });
      return { success: false, message: error.message };
  }
};

// Records that a staff member opened the WhatsApp reminder for this vehicle's last visit
export const markReminderSent = (body: any): any => async (dispatch: Dispatch): Promise<any> =>{
  try {
      const response = await fetch(`${API_BASE_URL}/api/Reminders/MarkSent`, {
          method: "POST",
          headers: {
              'Content-Type': 'application/json',
          },
          body: JSON.stringify(body)
      });
      const res = await response.json();

      if (res.code === 200){

          dispatch({ type: REMINDER_MARK_SENT_DATA, payload: res });
          return { success: true, ...res };
      } else {
          dispatch({ type: REMINDER_DUE_END, payload: res.message, loading: false });
          return { success: false, ...res };
      }
  } catch (error: any) {
      dispatch({ type: REMINDER_DUE_END, payload: error.message, loading: false });
      return { success: false, message: error.message };
  }
};
