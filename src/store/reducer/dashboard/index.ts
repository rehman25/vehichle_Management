/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  DASHBOARD_SUMMARY_DATA,
  DASHBOARD_SUMMARY_END,
  DASHBOARD_SUMMARY_START,
} from "../../slice/type";

interface InitState {
  data: any[];
  dataSingle: any[];
  loading: boolean;
}

const initState: InitState = {
  data: [],
  dataSingle: [],
  loading: false,
};

interface Action {
  type: string;
  payload?: any;
  loading?: boolean;
}

const dashboard_Red = (state = initState, action: Action): InitState => {
  switch (action.type) {
    case DASHBOARD_SUMMARY_START:
      return {
        ...state,
        loading: action.loading ?? false,
      };
    case DASHBOARD_SUMMARY_DATA:
      return {
        ...state,
        data: action.payload ?? [],
        loading: action.loading ?? false,
      };
    case DASHBOARD_SUMMARY_END:
      return {
        ...state,
        dataSingle: action.payload ?? [],
        loading: action.loading ?? false,
      };

    default:
      return state;
  }
};

export default dashboard_Red;
