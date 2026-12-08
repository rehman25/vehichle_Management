/* eslint-disable @typescript-eslint/no-explicit-any */
import { AUTH_DATA, AUTH_END, AUTH_SETUP_STATUS_DATA, AUTH_START } from "../../slice/type";

interface InitState {
  data: any[];
  dataSingle: any[];
  dataById: any[]; // setup status
  loading: boolean;
}

const initState: InitState = {
  data: [],
  dataSingle: [],
  dataById: [],
  loading: false,
};

interface Action {
  type: string;
  payload?: any;
  loading?: boolean;
}

const auth_Red = (state = initState, action: Action): InitState => {
  switch (action.type) {
    case AUTH_START:
      return {
        ...state,
        loading: action.loading ?? false,
      };
    case AUTH_DATA:
      return {
        ...state,
        data: action.payload ?? [],
        loading: action.loading ?? false,
      };
    case AUTH_SETUP_STATUS_DATA:
      return {
        ...state,
        dataById: action.payload ?? [],
      };
    case AUTH_END:
      return {
        ...state,
        dataSingle: action.payload ?? [],
        loading: action.loading ?? false,
      };

    default:
      return state;
  }
};

export default auth_Red;
