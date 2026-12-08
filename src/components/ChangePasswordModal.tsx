/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState } from "react";
import { Input, message, Modal } from "antd";
import { connect } from "react-redux";
import { changePassword } from "../store/slice/auth/index";

type ChangePasswordModalProps = {
  open: boolean;
  onClose: () => void;
  auth_Red: any;
  changePassword: (body: any) => any;
};

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ open, onClose, auth_Red, changePassword }) => {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const close = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    onClose();
  };

  const save = async () => {
    if (newPassword !== confirmPassword) {
      message.error("New passwords do not match.");
      return;
    }
    const res = await changePassword({ currentPassword, newPassword });
    if (res?.success) {
      message.success("Password changed.");
      close();
    } else {
      message.error(res?.message || "Could not change the password.");
    }
  };

  return (
    <Modal
      title="Change password"
      open={open}
      onOk={save}
      onCancel={close}
      okText="Save"
      confirmLoading={auth_Red?.loading}
      destroyOnClose
    >
      <div className="space-y-3">
        <Input.Password
          placeholder="Current password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          autoComplete="current-password"
        />
        <Input.Password
          placeholder="New password (at least 6 characters)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          autoComplete="new-password"
        />
        <Input.Password
          placeholder="Confirm new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          onPressEnter={save}
          autoComplete="new-password"
        />
      </div>
    </Modal>
  );
};

function mapStateToProps(state: any) {
  return {
    auth_Red: state.auth_Red,
  };
}

export default connect(mapStateToProps, { changePassword })(ChangePasswordModal);
