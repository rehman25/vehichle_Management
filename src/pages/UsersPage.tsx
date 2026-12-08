/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useCallback, useEffect, useState } from "react";
import Layout from "../constant/Layout";
import { Input, message, Modal, Pagination, Select, Switch, Table, Tag } from "antd";
import { FaRegEdit } from "react-icons/fa";
import { connect } from "react-redux";
import * as Action from "../store/slice/userManagement/index";
import { getCurrentUser } from "../auth/session";

interface UsersPageProps {
  user_Red: any;
  role_Red: any;
  getUsers: (params: any) => any;
  addUser: (body: any) => any;
  updateUser: (body: any) => any;
  getRoles: () => any;
}

interface UserForm {
  id: number;
  username: string;
  fullName: string;
  roleId: number | null;
  isActive: boolean;
  password: string;
}

const emptyForm: UserForm = { id: 0, username: "", fullName: "", roleId: null, isActive: true, password: "" };

const formatDateTime = (value?: string) => {
  if (!value) return "Never";
  const utc = /Z|[+-]\d\d:\d\d$/.test(value) ? value : `${value}Z`;
  return new Date(utc).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const UsersPage: React.FC<UsersPageProps> = ({ user_Red, role_Red, getUsers, addUser, updateUser, getRoles }) => {
  const [searchInput, setSearchInput] = useState("");
  const [searchText, setSearchText] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const [form, setForm] = useState<UserForm | null>(null);
  const [saving, setSaving] = useState(false);
  const me = getCurrentUser();

  const loadUsers = useCallback(() => {
    getUsers({ pageNumber: currentPage, pageSize, searchText });
  }, [getUsers, currentPage, pageSize, searchText]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    getRoles();
  }, [getRoles]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setSearchText(searchInput.trim());
      setCurrentPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const result = user_Red?.data?.data;
  const users: any[] = result?.data ?? [];
  const totalRecords: number = result?.totalCount ?? 0;
  const roles: any[] = role_Red?.data?.data ?? [];
  const isEditing = (form?.id ?? 0) > 0;

  const save = async () => {
    if (!form) return;
    if (!form.roleId) {
      message.error("Please choose a role.");
      return;
    }
    setSaving(true);
    const res = isEditing
      ? await updateUser({
          id: form.id,
          fullName: form.fullName,
          roleId: form.roleId,
          isActive: form.isActive,
          newPassword: form.password || null,
        })
      : await addUser({
          username: form.username,
          fullName: form.fullName,
          password: form.password,
          roleId: form.roleId,
          isActive: form.isActive,
        });
    setSaving(false);

    if (res?.success) {
      message.success(isEditing ? "User updated." : "User created.");
      setForm(null);
      loadUsers();
    } else {
      message.error(res?.message || "Could not save the user.");
    }
  };

  const columns: any[] = [
    { title: "Username", dataIndex: "username", key: "username" },
    { title: "Name", dataIndex: "fullName", key: "fullName" },
    {
      title: "Role",
      dataIndex: "roleName",
      key: "roleName",
      render: (v: string, row: any) => (row.isAdmin ? <Tag color="gold">{v}</Tag> : <Tag color="blue">{v}</Tag>),
    },
    {
      title: "Status",
      dataIndex: "isActive",
      key: "isActive",
      render: (v: boolean) => (v ? <Tag color="green">Active</Tag> : <Tag color="red">Inactive</Tag>),
    },
    { title: "Last Login", dataIndex: "lastLoginAt", key: "lastLoginAt", render: (v: string) => formatDateTime(v) },
    {
      title: "Actions",
      key: "actions",
      width: 90,
      render: (_: any, row: any) => (
        <FaRegEdit
          color="blue"
          size={22}
          style={{ cursor: "pointer" }}
          title="Edit user"
          onClick={() =>
            setForm({
              id: row.id,
              username: row.username,
              fullName: row.fullName,
              roleId: row.roleId,
              isActive: row.isActive,
              password: "",
            })
          }
        />
      ),
    },
  ];

  return (
    <Layout>
      <div className="p-2">
        <div className="flex items-center justify-between mb-5">
          <p className="text-[22px] font-semibold text-gray-800 border-l-4 border-primary pl-3">Users</p>
          <button
            type="button"
            onClick={() => setForm({ ...emptyForm })}
            className="bg-supporting_blue text-white rounded-[10px] py-2 px-4 text-[16px]"
          >
            Add User
          </button>
        </div>

        <div className="flex items-center gap-3 mb-4">
          <Input
            allowClear
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search username or name"
            style={{ width: 280 }}
          />
          <span className="ml-auto text-supporting_gray">{totalRecords} users</span>
        </div>

        <Table
          className="custom-table"
          loading={user_Red?.loading}
          columns={columns}
          dataSource={users}
          rowKey="id"
          pagination={false}
          bordered={false}
          scroll={{ x: true }}
        />

        <div className="mt-6 flex justify-end bg-white p-4 rounded-lg shadow-sm">
          <Pagination
            current={currentPage}
            pageSize={pageSize}
            total={totalRecords}
            onChange={(page, size) => {
              setCurrentPage(size !== pageSize ? 1 : page);
              setPageSize(size);
            }}
            showSizeChanger
            pageSizeOptions={["15", "30", "50"]}
          />
        </div>
      </div>

      <Modal
        title={isEditing ? `Edit ${form?.username}` : "Add User"}
        open={form !== null}
        onOk={save}
        onCancel={() => setForm(null)}
        okText="Save"
        confirmLoading={saving}
        destroyOnClose
      >
        {form && (
          <div className="space-y-4">
            <div>
              <p className="mb-1">Full Name</p>
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div>
              <p className="mb-1">Username</p>
              <Input
                value={form.username}
                disabled={isEditing}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                autoComplete="off"
              />
            </div>
            <div>
              <p className="mb-1">Role</p>
              <Select
                className="w-full"
                value={form.roleId ?? undefined}
                placeholder="Choose a role"
                onChange={(value) => setForm({ ...form, roleId: value })}
                options={roles.map((r) => ({ label: r.isAdmin ? `${r.name} (all permissions)` : r.name, value: r.id }))}
              />
            </div>
            <div>
              <p className="mb-1">{isEditing ? "New Password (leave empty to keep the current one)" : "Password"}</p>
              <Input.Password
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                autoComplete="new-password"
                placeholder="At least 6 characters"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={form.isActive}
                disabled={isEditing && form.id === me?.id}
                onChange={(checked) => setForm({ ...form, isActive: checked })}
              />
              <span>{form.isActive ? "Active: can sign in" : "Inactive: cannot sign in"}</span>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

function mapStateToProps(state: any) {
  return {
    user_Red: state.user_Red,
    role_Red: state.role_Red,
  };
}

export default connect(mapStateToProps, Action)(UsersPage);
