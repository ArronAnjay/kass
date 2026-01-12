"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"

interface QRCodeProps {
  amount: number
}

export default function QRCodeComponent({ amount }: QRCodeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [qrImage, setQrImage] = useState<string | null>(null)

  const QRIS_STRING =
    "00020101021126610014COM.GO-JEK.WWW01189360091437297740100210G7297740100303UMI51440014ID.CO.QRIS.WWW0215ID10254275632970303UMI5204721053033605802ID5914ARRON, Laundry6007BONTANG61057531162070703A016304070E"

  useEffect(() => {
    generateQRCode()
  }, [amount])

  const generateQRCode = async () => {
    try {
      // Gunakan QR Server API untuk generate QR code
      const encodedQRIS = encodeURIComponent(QRIS_STRING)
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodedQRIS}`
      setQrImage(qrUrl)
    } catch (error) {
      console.error("[v0] Error generating QR code:", error)
    }
  }

  return (
    <div className="flex flex-col items-center gap-3">
      {qrImage ? (
        <Image
          src={qrImage || "/placeholder.svg"}
          alt="QRIS Code"
          width={250}
          height={250}
          priority
          className="border-2 border-border rounded-lg p-2 bg-white"
        />
      ) : (
        <div className="w-64 h-64 bg-muted rounded-lg flex items-center justify-center">
          <p className="text-muted-foreground">Loading QR Code...</p>
        </div>
      )}
      <div className="text-center">
        <p className="text-sm font-medium text-foreground">Nominal: Rp{amount.toLocaleString("id-ID")}</p>
        <p className="text-xs text-muted-foreground mt-1">Scan dengan Gopay, OVO, Dana, atau e-wallet lainnya</p>
      </div>
    </div>
  )
}
