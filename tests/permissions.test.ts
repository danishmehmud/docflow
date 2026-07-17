import { describe, it, expect } from "vitest";

// Test the permission logic used in the document page
function getPermission(
  ownerId: string,
  currentUserId: string,
  shares: Array<{ userId: string; permission: string }>
): string {
  if (ownerId === currentUserId) return "edit";
  const share = shares.find((s) => s.userId === currentUserId);
  return share?.permission ?? "view";
}

describe("Document permissions", () => {
  const ownerId = "owner_1";

  it("owner always has edit permission", () => {
    expect(getPermission(ownerId, ownerId, [])).toBe("edit");
  });

  it("shared user with edit permission can edit", () => {
    const shares = [{ userId: "user_2", permission: "edit" }];
    expect(getPermission(ownerId, "user_2", shares)).toBe("edit");
  });

  it("shared user with view permission can only view", () => {
    const shares = [{ userId: "user_2", permission: "view" }];
    expect(getPermission(ownerId, "user_2", shares)).toBe("view");
  });

  it("non-shared user defaults to view", () => {
    const shares = [{ userId: "user_2", permission: "edit" }];
    expect(getPermission(ownerId, "user_3", shares)).toBe("view");
  });

  it("user with no shares defaults to view", () => {
    expect(getPermission(ownerId, "user_2", [])).toBe("view");
  });

  it("owner retains edit even if listed in shares", () => {
    const shares = [{ userId: ownerId, permission: "view" }];
    expect(getPermission(ownerId, ownerId, shares)).toBe("edit");
  });
});
