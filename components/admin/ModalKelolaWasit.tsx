'use client'
import React, { useState, useEffect } from 'react'
import { Icon } from '@iconify/react'
import { notify } from '@/lib/toast'
import { AppDialog, ConfirmDialog } from '@/components/ui/overlays'

export interface WasitFormData {
  id?: string;
  name: string;
  username: string;
  email?: string; // hanya dipakai saat mode 'add'
  password?: string; // hanya dipakai saat mode 'add'
  phone?: string;
}

export interface ResetPasswordData {
  id: string;
  passwordLama: string;
  passwordBaru: string;
}

interface ModalKelolaWasitProps {
  isOpen: boolean;
  onClose: () => void;
  mode: 'add' | 'edit' | 'reset' | 'delete';
  initialData?: {
    id: string;
    name: string;
    username: string;
  } | null;
  onSubmit?: (data: WasitFormData) => void;
  onResetPassword?: (data: ResetPasswordData) => void;
  onDelete?: (id: string) => void;
  isSubmitting?: boolean;
}

export default function ModalKelolaWasit({
  isOpen,
  onClose,
  mode,
  initialData,
  onSubmit,
  onResetPassword,
  onDelete,
  isSubmitting,
}: ModalKelolaWasitProps) {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordLama, setPasswordLama] = useState('');
  const [passwordBaru, setPasswordBaru] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordLama, setShowPasswordLama] = useState(false);
  const [showPasswordBaru, setShowPasswordBaru] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name);
        setUsername(initialData.username);
      } else {
        setName('');
        setUsername('');
      }
      setEmail('');
      setPassword('');
      setPasswordLama('');
      setPasswordBaru('');
      setShowPassword(false);
      setShowPasswordLama(false);
      setShowPasswordBaru(false);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  // ---------- Mode Delete ----------
  if (mode === 'delete') {
    return (
      <ConfirmDialog
        open={isOpen}
        onOpenChange={(open) => {
          if (!open && !isSubmitting) onClose();
        }}
        title={`Hapus wasit ${initialData?.username ? `"${initialData.username}"` : 'ini'}?`}
        description="Akun wasit yang dihapus tidak dapat digunakan kembali untuk input hasil pertandingan."
        confirmLabel="Ya, hapus"
        cancelLabel="Tidak, batalkan"
        variant="destructive"
        loading={Boolean(isSubmitting)}
        onConfirm={() => {
          if (initialData) onDelete?.(initialData.id);
        }}
      />
    );
  }

  const getTitle = () => {
    if (mode === 'add') return 'Tambah Wasit';
    if (mode === 'edit') return 'Edit Data Wasit';
    if (mode === 'reset') return 'Ubah Password Wasit';
    return '';
  };

  const getButtonText = () => {
    if (mode === 'add') return 'Tambah Wasit';
    if (mode === 'edit') return 'Simpan Perubahan';
    if (mode === 'reset') return 'Simpan Perubahan Password';
    return '';
  };

  const handleSubmit = () => {
    if (isSubmitting) return;
    if (mode === 'reset') {
      if (!passwordLama || !passwordBaru) {
        notify.warning('Password lama dan password baru wajib diisi!');
        return;
      }
      if (passwordBaru.length < 6) {
        notify.warning('Password baru minimal 6 karakter!');
        return;
      }
      if (!initialData?.id) return;
      onResetPassword?.({ id: initialData.id, passwordLama, passwordBaru });
      return;
    }

    // mode add / edit
    if (!name.trim() || !username.trim()) {
      notify.warning('Nama dan username wajib diisi!');
      return;
    }
    if (mode === 'add') {
      if (!email.trim()) {
        notify.warning('Email wajib diisi!');
        return;
      }
      if (!password || password.length < 6) {
        notify.warning('Password minimal 6 karakter!');
        return;
      }
    }

    onSubmit?.({
      id: initialData?.id,
      name,
      username,
      ...(mode === 'add' ? { email, password } : {}),
    });
  };

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting) onClose();
      }}
      title={getTitle()}
      size="sm"
      disableBackdropDismiss={Boolean(isSubmitting)}
    >
      <div className="flex flex-col gap-y-5">

        {/* Form Inputs */}
        <div className="flex flex-col gap-y-4">

          {(mode === 'add' || mode === 'edit') && (
            <div className="flex flex-col gap-y-1.5">
              <label className="text-[11px] font-bold text-[#124747]">Nama Lengkap</label>
              <input
                type="text"
                placeholder="Nama lengkap wasit"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-bold text-[#198182] focus:outline-none focus:border-[#198182] transition-colors"
              />
            </div>
          )}

          <div className="flex flex-col gap-y-1.5">
            <label className="text-[11px] font-bold text-[#124747]">Username</label>
            <input
              type="text"
              placeholder="Username wasit"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              disabled={mode === 'reset'}
              className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-bold text-[#198182] focus:outline-none focus:border-[#198182] transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
            />
          </div>

          {/* Email — HANYA tampil saat mode 'add', tidak bisa diubah saat edit */}
          {mode === 'add' && (
            <div className="flex flex-col gap-y-1.5">
              <label className="text-[11px] font-bold text-[#124747]">Email<span className="text-red-500">*</span></label>
              <input
                type="email"
                placeholder="email@contoh.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl px-4 py-3 text-xs font-bold text-[#198182] focus:outline-none focus:border-[#198182] transition-colors"
              />
            </div>
          )}

          {mode === 'add' && (
            <div className="flex flex-col gap-y-1.5">
              <label className="text-[11px] font-bold text-[#124747]">Password<span className="text-red-500">*</span></label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Harus memiliki minimal 6 karakter!"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl pl-4 pr-10 py-3 text-xs font-bold text-[#198182] focus:outline-none focus:border-[#198182] transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#198182] hover:text-[#124747] transition-colors cursor-pointer"
                >
                  <Icon icon={showPassword ? "mdi:eye" : "mdi:eye-off"} className="text-lg" />
                </button>
              </div>
            </div>
          )}

          {mode === 'reset' && (
            <>
              <div className="flex flex-col gap-y-1.5">
                <label className="text-[11px] font-bold text-[#124747]">Password Lama<span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    type={showPasswordLama ? 'text' : 'password'}
                    placeholder="*************"
                    value={passwordLama}
                    onChange={(e) => setPasswordLama(e.target.value)}
                    className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl pl-4 pr-10 py-3 text-xs font-bold text-[#198182] focus:outline-none focus:border-[#198182] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordLama(!showPasswordLama)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#198182] hover:text-[#124747] transition-colors cursor-pointer"
                  >
                    <Icon icon={showPasswordLama ? "mdi:eye" : "mdi:eye-off"} className="text-lg" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-y-1.5">
                <label className="text-[11px] font-bold text-[#124747]">Password Baru<span className="text-red-500">*</span></label>
                <div className="relative">
                  <input
                    type={showPasswordBaru ? 'text' : 'password'}
                    placeholder="*************"
                    value={passwordBaru}
                    onChange={(e) => setPasswordBaru(e.target.value)}
                    className="w-full bg-[#E6F3F3]/50 border border-[#D1F2DF] rounded-xl pl-4 pr-10 py-3 text-xs font-bold text-[#198182] focus:outline-none focus:border-[#198182] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasswordBaru(!showPasswordBaru)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#198182] hover:text-[#124747] transition-colors cursor-pointer"
                  >
                    <Icon icon={showPasswordBaru ? "mdi:eye" : "mdi:eye-off"} className="text-lg" />
                  </button>
                </div>
              </div>
            </>
          )}

        </div>

        {/* Action Button */}
        <div className="flex justify-center mt-2">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            aria-busy={Boolean(isSubmitting)}
            className="w-full min-h-11 bg-[#198182] hover:bg-[#124747] text-white font-bold text-xs py-3 px-6 rounded-xl flex items-center justify-center gap-x-2 transition-all cursor-pointer shadow-sm disabled:opacity-50"
          >
            <Icon icon={mode === 'add' ? "mdi:plus" : "mdi:check"} className="text-base" />
            {isSubmitting ? 'Memproses...' : getButtonText()}
          </button>
        </div>

      </div>
    </AppDialog>
  )
}
