export type Permission = "view" | "edit";

export interface UserInfo {
  id: string;
  name: string;
  email: string;
}

export interface DocumentInfo {
  id: string;
  title: string;
  content: unknown;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner: UserInfo;
  shares?: DocumentShareInfo[];
}

export interface DocumentShareInfo {
  id: string;
  documentId: string;
  userId: string;
  permission: Permission;
  user: UserInfo;
}
