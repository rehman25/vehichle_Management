/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  ROLES_CATALOG_DATA,
  ROLES_DATA,
  ROLES_END,
  ROLES_START,
  USERS_DATA,
  USERS_END,
  USERS_START,
} from "../../slice/type";

interface InitState {
  data: any[];
  dataSingle: any[];
  dataById: any[];
  loading: boolean;
}

interface Action {
  type: string;
  payload?: any;
  loading?: boolean;
}

const initState: InitState = {
  data: [],
  dataSingle: [],
  dataById: [],
  loading: false,
};

// Users list in data
export const user_Red = (state = initState, action: Action): InitState => {
  switch (action.type) {
    case USERS_START:
      return { ...state, loading: action.loading ?? false };
    case USERS_DATA:
      return { ...state, data: action.payload ?? [], loading: action.loading ?? false };
    case USERS_END:
      return { ...state, dataSingle: action.payload ?? [], loading: action.loading ?? false };
    default:
      return state;
  }
};

// Roles in data, the permission catalog in dataById
export const role_Red = (state = initState, action: Action): InitState => {
  switch (action.type) {
    case ROLES_START:
      return { ...state, loading: action.loading ?? false };
    case ROLES_DATA:
      return { ...state, data: action.payload ?? [], loading: action.loading ?? false };
    case ROLES_CATALOG_DATA:
      return { ...state, dataById: action.payload ?? [], loading: action.loading ?? false };
    case ROLES_END:
      return { ...state, dataSingle: action.payload ?? [], loading: action.loading ?? false };
    default:
      return state;
  }
};
