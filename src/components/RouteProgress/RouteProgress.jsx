import { useLocation } from "react-router-dom";
import "./RouteProgress.css";

export default function RouteProgress() {
  const { pathname } = useLocation();
  // the key makes React recreate the bar on every route change, which restarts the animation
  return <div key={pathname} className="route-progress" />;
}