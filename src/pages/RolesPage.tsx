/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState } from "react";
import Layout from "../constant/Layout";
import { Checkbox, Input, message, Modal, Table, Tag } from "antd";
import { FaRegEdit } from "react-icons/fa";
import { MdDeleteForever } from "react-icons/md";
import { connect } from "react-redux";
import * as Action from "../store/slice/userManagement/index";

interface RolesPageProps {
  role_Red: any;
  getRoles: () => any;
  getPermissionCatalog: () => any;
  addRole: (body: any) => any;
  updateRole: (body: any) => any;
  deleteRole: (id: number) => any;
}

interface RoleForm {
  id: number;
  name: string;
  permissions: string[];
}

const RolesPage: React.FC<RolesPageProps> = ({
  role_Red,
  getRoles,
  getPermissionCatalog,
  addRole,
  updateRole,
  deleteRole,
}) => {
  const [form, setForm] = useState<RoleForm | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getRoles();
    getPermissionCatalog();
  }, [getRoles, getPermissionCatalog]);

  const roles: any[] = role_Red?.data?.data ?? [];
  const catalog: any[] = role_Red?.dataById?.data ?? [];
  const isEditing = (form?.id ?? 0) > 0;

  const togglePermission = (code: string, checked: boolean) => {
    if (!form) return;
    const permissions = checked
      ? [...new Set([...form.permissions, code])]
      : form.permissions.filter((p) => p !== code);
    setForm({ ...form, permissions });
  };

  const toggleModule = (module: any, checked: boolean) => {
    if (!form) return;
    const codes: string[] = module.permissions.map((p: any) => p.code);
    const permissions = checked
      ? [...new Set([...form.permissions, ...codes])]
      : form.permissions.filter((p) => !codes.includes(p));
    setForm({ ...form, permissions });
  };

  const save = async () => {
    if (!form) return;
    setSaving(true);
    const body = { id: form.id, name: form.name, permissions: form.permissions };
    const res = isEditing ? await updateRole(body) : await addRole(body);
    setSaving(false);

    if (res?.success) {
      message.success(isEditing ? "Role updated. Users get the change the next time they open the app." : "Role created.");
      setForm(null);
      getRoles();
    } else {
      message.error(res?.message || "Could not save the role.");
    }
  };

  const confirmDelete = (role: any) => {
    Modal.confirm({
      title: `Delete role "${role.name}"?`,
      content: "This cannot be undone.",
      okText: "Delete",
      okButtonProps: { danger: true },
      onOk: async () => {
        const res = await deleteRole(role.id);
        if (res?.success) {
          message.success("Role deleted.");
          getRoles();
        } else {
          message.error(res?.message || "Could not delete the role.");
        }
      },
    });
  };

  const columns: any[] = [
    {
      title: "Role",
      dataIndex: "name",
      key: "name",
      render: (v: string, row: any) => (row.isAdmin ? <Tag color="gold">{v}</Tag> : <span>{v}</span>),
    },
    {
      title: "Permissions",
      key: "permissions",
      render: (_: any, row: any) => (row.isAdmin ? "All (Admin)" : `${row.permissions.length} permissions`),
    },
    { title: "Users", dataIndex: "userCount", key: "userCount", width: 90 },
    {
      title: "Actions",
      key: "actions",
      width: 110,
      render: (_: any, row: any) =>
        row.isAdmin ? (
          <span className="text-supporting_gray text-[13px]">Fixed</span>
        ) : (
          <div className="flex gap-3">
            <FaRegEdit
              color="blue"
              size={22}
              style={{ cursor: "pointer" }}
              title="Edit role"
              onClick={() => setForm({ id: row.id, name: row.name, permissions: [...row.permissions] })}
            />
            <MdDeleteForever
              color="red"
              size={24}
              style={{ cursor: "pointer" }}
              title="Delete role"
              onClick={() => confirmDelete(row)}
            />
          </div>
        ),
    },
  ];

  return (
    <Layout>
      <div className="p-2">
        <div className="flex items-center justify-between mb-5">
          <p className="text-[22px] font-semibold text-gray-800 border-l-4 border-primary pl-3">Roles & Permissions</p>
          <button
            type="button"
            onClick={() => setForm({ id: 0, name: "", permissions: [] })}
            className="bg-supporting_blue text-white rounded-[10px] py-2 px-4 text-[16px]"
          >
            Add Role
          </button>
        </div>

        <Table
          className="custom-table"
          loading={role_Red?.loading}
          columns={columns}
          dataSource={roles}
          rowKey="id"
          pagination={false}
          bordered={false}
          scroll={{ x: true }}
        />
      </div>

      <Modal
        title={isEditing ? `Edit role: ${form?.name}` : "Add Role"}
        open={form !== null}
        onOk={save}
        onCancel={() => setForm(null)}
        okText="Save"
        confirmLoading={saving}
        width={760}
        destroyOnClose
      >
        {form && (
          <div className="space-y-4">
            <div>
              <p className="mb-1">Role Name</p>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Cashier, Mechanic, Manager"
              />
            </div>
            <p className="text-supporting_gray text-[13px]">
              Tick what this role may open and do. Pages without a ticked permission are hidden from its users.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[55vh] overflow-y-auto pr-1">
              {catalog.map((module: any) => {
                const codes: string[] = module.permissions.map((p: any) => p.code);
                const checkedCount = codes.filter((c) => form.permissions.includes(c)).length;
                return (
                  <div key={module.module} className="border border-gray-200 rounded-[10px] p-3">
                    <Checkbox
                      checked={checkedCount === codes.length}
                      indeterminate={checkedCount > 0 && checkedCount < codes.length}
                      onChange={(e) => toggleModule(module, e.target.checked)}
                    >
                      <span className="font-bold">{module.module}</span>
                    </Checkbox>
                    <div className="mt-2 ml-6 flex flex-col gap-1">
                      {module.permissions.map((p: any) => (
                        <Checkbox
                          key={p.code}
                          checked={form.permissions.includes(p.code)}
                          onChange={(e) => togglePermission(p.code, e.target.checked)}
                        >
                          {p.label}
                        </Checkbox>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

function mapStateToProps(state: any) {
  return {
    role_Red: state.role_Red,
  };
}

export default connect(mapStateToProps, Action)(RolesPage);
