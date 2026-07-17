"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { UserInfo } from "@/types";

interface CurrentUserContextType {
  currentUser: UserInfo | null;
  users: UserInfo[];
  switchUser: (user: UserInfo) => void;
  loading: boolean;
}

const CurrentUserContext = createContext<CurrentUserContextType>({
  currentUser: null,
  users: [],
  switchUser: () => {},
  loading: true,
});

export function CurrentUserProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<UserInfo | null>(null);
  const [users, setUsers] = useState<UserInfo[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/users")
      .then((res) => res.json())
      .then((data: UserInfo[]) => {
        setUsers(data);
        const savedId = localStorage.getItem("docflow-current-user");
        const saved = data.find((u) => u.id === savedId);
        setCurrentUser(saved ?? data[0] ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const switchUser = useCallback((user: UserInfo) => {
    setCurrentUser(user);
    localStorage.setItem("docflow-current-user", user.id);
  }, []);

  return (
    <CurrentUserContext.Provider
      value={{ currentUser, users, switchUser, loading }}
    >
      {children}
    </CurrentUserContext.Provider>
  );
}

export function useCurrentUser() {
  return useContext(CurrentUserContext);
}
