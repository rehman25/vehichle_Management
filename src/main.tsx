import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@ant-design/v5-patch-for-react-19";
import "./index.css";
import App from "./App.tsx";
import { Provider } from "react-redux";
import store from "./store/store.ts";
import { installAuthFetch } from "./auth/authFetch.ts";
import { clearSession, getSession } from "./auth/session.ts";
import { refreshSession } from "./store/slice/auth/index.ts";

// Before anything fetches: every API call from here on carries the signed-in user's token
installAuthFetch();

const render = () =>
  createRoot(document.getElementById("root")!).render(
    <Provider store={store}>
      <StrictMode>
        <App />
      </StrictMode>
    </Provider>
  );

// A stored login is refreshed first, so menus reflect the role's current permissions
if (getSession()) {
  store
    .dispatch(refreshSession())
    .then((res: { success?: boolean; code?: number }) => {
      if (!res?.success && res?.code === 401) clearSession();
    })
    .finally(render);
} else {
  render();
}
