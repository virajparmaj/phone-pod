import React from "react";
import ReactDOM from "react-dom/client";
import "./styles.css";

const mode = new URL(window.location.href).searchParams.get("mode");
const local = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
const showSample = mode === "demo" || (mode !== "mac" && !local);
const Workspace = React.lazy(showSample ? () => import("./demo/SampleWorkspace.jsx") : () => import("./App.jsx"));

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <React.Suspense fallback={null}>
      <Workspace />
    </React.Suspense>
  </React.StrictMode>
);
