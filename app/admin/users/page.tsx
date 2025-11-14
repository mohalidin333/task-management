"use client";

import React from "react";
import AddUserModal from "@/components/add-user-modal";
import UsersTable from "@/components/users-table";
import { useUsers } from "@/hooks/useUsers";
import { User } from "@/types/user.type";
import DeleteUserModal from "@/components/delete-user-modal";
import EditUserModal from "@/components/edit-user-modal";

export default function UsersPage() {
  const { data: users, isError, refetch } = useUsers();

  const [editUser, setEditUser] = React.useState<User | null>(null);
  const [deleteUser, setDeleteUser] = React.useState<User | null>(null);
  const [createUser, setCreateUser] = React.useState<boolean>(false);

  console.log(users)

  const handleCreateUser = () => setCreateUser(true);
  const handleEditUser = (user: User) => setEditUser(user);
  const handleDeleteUser = (user: User) => setDeleteUser(user);

  return (
    <div className="p-6 space-y-4">
      <UsersTable
        data={users || []}
        onCreate={handleCreateUser}
        onEdit={handleEditUser}
        onDelete={handleDeleteUser}
      />

      {isError && (
        <div className="text-red-500 text-sm">
          Error fetching users. Try reloading.
        </div>
      )}

      <AddUserModal
        open={createUser}
        onOpenChange={(open) => {
          setCreateUser(open);
          if (!open) refetch();
        }}
      />

      <DeleteUserModal
        user={deleteUser}
        open={deleteUser !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteUser(null);
        }}
      />

      <EditUserModal
        user={editUser}
        open={editUser !== null}
        onOpenChange={(open) => {
          if (!open) setEditUser(null);
        }}
      />
    </div>
  );
}
