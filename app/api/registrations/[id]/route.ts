import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma' // Sesuaikan dengan instance koneksi database / Prisma Anda

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: registrationId } = await params


    // 1. Validasi apakah ID pendaftaran dikirimkan
    if (!registrationId) {
      return NextResponse.json(
        { message: 'ID Pendaftaran tidak ditemukan' },
        { status: 400 }
      );
    }

    // 2. Lakukan pengecekan apakah data tersebut ada di database
    const existingRegistration = await prisma.registration.findUnique({
      where: { id: registrationId },
    });

    if (!existingRegistration) {
      return NextResponse.json(
        { message: 'Data pendaftaran tidak ditemukan di server' },
        { status: 404 }
      );
    }

    // 3. Eksekusi penghapusan data
    await prisma.registration.delete({
      where: { id: registrationId },
    });

    return NextResponse.json(
      { message: 'Nomor lomba berhasil dihapus dari keranjang' },
      { status: 200 }
    );

  } catch (error: any) {
    console.error('Error saat menghapus registrasi:', error);
    return NextResponse.json(
      { message: 'Terjadi kesalahan internal server', error: error.message },
      { status: 500 }
    );
  }
}