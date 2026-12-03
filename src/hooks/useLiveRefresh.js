import { useEffect, useRef } from "react";
import socket from "../realtime/socket";

export default function useLiveRefresh(refresh) {
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;

  useEffect(() => {
    const update = () => refreshRef.current?.();
    socket.on("data_updated", update);
    return () => socket.off("data_updated", update);
  }, []);
}
