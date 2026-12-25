"use client";

import { useState } from "react";
import { donationConfig, isAllowedDonationUrl } from "@/features/temple/donation/donationConfig";

export function DonationPanel({ onClose, onBack }: { onClose: () => void; onBack: () => void }) {
  const [imageFailed, setImageFailed] = useState(false);
  const { qrImageUrl, paymentUrl } = donationConfig;
  const hasImage = isAllowedDonationUrl(qrImageUrl, true);
  const hasLink = isAllowedDonationUrl(paymentUrl);
  return <section role="dialog" aria-labelledby="donation-title" className="absolute right-3 top-16 max-h-[calc(100dvh-5rem)] w-[min(20rem,calc(100vw-1.5rem))] overflow-auto rounded-xl border border-amber-100/20 bg-[#211b16]/95 p-5 text-amber-50 shadow-xl">
    <div className="flex items-center justify-between gap-3">
      <h2 id="donation-title" className="text-lg">Cúng dường</h2>
      <button autoFocus type="button" onClick={onClose} aria-label="Đóng cúng dường" className="rounded px-3 py-1 hover:bg-white/10">×</button>
    </div>
    {hasImage && !imageFailed ? <div className="my-4">
      {/* Preserve the supplied image without optimization, cropping or overlays. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qrImageUrl} alt="Mã QR cúng dường do chủ dự án cung cấp" onError={() => setImageFailed(true)} referrerPolicy="no-referrer" className="h-auto w-full rounded bg-white p-3 object-contain" />
      <p className="mt-2 text-sm">Quét mã bằng ứng dụng thanh toán của bạn.</p>
    </div> : <p role="status" className="my-4 text-sm leading-6 text-amber-100/80">{imageFailed ? "Không tải được ảnh QR. Vui lòng thử lại sau." : hasLink ? "Mở đường dẫn bên dưới để cúng dường." : "Chưa có mã QR cúng dường. Cần chủ dự án cung cấp ảnh QR hoặc URL thanh toán."}</p>}
    {hasLink && <a href={paymentUrl} target="_blank" rel="noopener noreferrer" className="my-3 block rounded bg-[#9b4b35] p-3 text-center text-sm">Mở trang cúng dường</a>}
    <p className="text-xs leading-5 text-amber-100/60">LotusVerse không thu thập hoặc lưu thông tin thanh toán và chưa xác nhận giao dịch. Vui lòng kiểm tra thông tin người nhận trong ứng dụng thanh toán.</p>
    <button type="button" onClick={onBack} className="mt-4 text-sm text-amber-200">← Quay lại bàn Tam Bảo</button>
    <p className="mt-3 text-xs text-amber-50/50">Cuộn để zoom nhẹ · Esc để đóng</p>
  </section>;
}
