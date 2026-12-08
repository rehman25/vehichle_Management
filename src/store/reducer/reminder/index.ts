/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  REMINDER_DUE_DATA,
  REMINDER_DUE_END,
  REMINDER_DUE_START,
  REMINDER_MARK_SENT_DATA,
} from "../../slice/type";

interface InitState {
  data: any[];
  dataSingle: any[];
  dataById: any[];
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

const reminder_Red = (state = initState, action: Action): InitState => {
  switch (action.type) {
    case REMINDER_DUE_START:
      return {
        ...state,
        loading: action.loading ?? false,
      };
    case REMINDER_DUE_DATA:
      return {
        ...state,
        data: action.payload ?? [],
        loading: action.loading ?? false,
      };
    case REMINDER_MARK_SENT_DATA:
      return {
        ...state,
        dataById: action.payload ?? [],
      };
    case REMINDER_DUE_END:
      return {
        ...state,
        dataSingle: action.payload ?? [],
        loading: action.loading ?? false,
      };

    default:
      return state;
  }
};

export default reminder_Red;
