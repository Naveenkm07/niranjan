'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import QRCode from 'qrcode';
import { formatDateTime } from '@/lib/utils';
import { Booking } from '@/types';

interface QRCodeDisplayProps {
  value: string;
  size?: number;
  label?: string;
}

export function QRCodeDisplay({ value, size = 224, label }: QRCodeDisplayProps) {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch((err) => {
        console.error('QR generation failed:', err);
      });
    return () => {
      active = false;
    };
  }, [value, size]);

  return (
    <div className="inline-flex flex-col items-center bg-white rounded-xl p-4 border border-gray-200 shadow-inner">
      {dataUrl ? (
        <Image
          src={dataUrl}
          alt={`QR code for ${label || value}`}
          width={size}
          height={size}
          unoptimized
          className="rounded-lg"
        />
      ) : (
        <div
          style={{ width: size, height: size }}
          className="bg-gray-100 animate-pulse rounded-lg flex items-center justify-center text-xs text-gray-400"
        >
          Generating QR...
        </div>
      )}
      {label && (
        <p className="mt-2 font-mono text-xs font-semibold text-gray-700">{label}</p>
      )}
    </div>
  );
}

export async function downloadBookingQrPng(booking: Booking, spaceName: string): Promise<void> {
  const payload = booking.qrCode || `PARKING|${booking.id}|${booking.spaceId}|${booking.vehicleNumber}`;
  const qrDataUrl = await QRCode.toDataURL(payload, {
    width: 260,
    margin: 2,
    color: { dark: '#0f172a', light: '#ffffff' },
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = 440;
  canvas.height = 500;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, canvas.width, 72);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Parking Space Finder Pass', 220, 44);

  const img = new window.Image();
  await new Promise<void>((resolve, reject) => {
    img.onload = () => resolve();
    img.onerror = () => reject(new Error('QR image load failed'));
    img.src = qrDataUrl;
  });

  ctx.drawImage(img, 90, 96, 260, 260);

  ctx.fillStyle = '#0f172a';
  ctx.font = 'bold 18px monospace';
  ctx.fillText(booking.id, 220, 386);

  ctx.fillStyle = '#334155';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(spaceName, 220, 420);

  ctx.fillStyle = '#64748b';
  ctx.font = '13px sans-serif';
  ctx.fillText(`Vehicle: ${booking.vehicleNumber}`, 220, 446);
  ctx.fillText(`${formatDateTime(booking.startDatetime)}`, 220, 470);

  const link = document.createElement('a');
  link.download = `parking-pass-${booking.id}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
